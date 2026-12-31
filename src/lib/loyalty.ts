import "server-only";
import { BRANCH_ID } from "./config";
import { db, dbErrorIs, must } from "./supabase";
import { rewardText, type AppliedReward, type Loyalty, type Reward } from "./loyaltyText";

/* Loyalty rewards (spec §21.3): earned by completed court bookings made while signed in, used on one court booking checkout. */
export class RewardError extends Error {}

export type RewardUse = { id: string; reward_id: string; user_id: string; order_id: string | null; discount: number; created_at: string; live: boolean };

export async function getRewards(opts: { activeOnly?: boolean } = {}): Promise<Reward[]> {
  let q = db().from("loyalty_rewards").select("*").eq("branch_id", BRANCH_ID).eq("deleted", false);
  if (opts.activeOnly) q = q.eq("active", true);
  return must(await q.order("bookings_needed").order("created_at")) as Reward[];
}
export async function getRewardUses(filter: { rewardIds?: string[]; userId?: string }): Promise<RewardUse[]> {
  let q = db().from("reward_uses").select("*");
  if (filter.rewardIds) { if (!filter.rewardIds.length) return []; q = q.in("reward_id", filter.rewardIds); }
  if (filter.userId) q = q.eq("user_id", filter.userId);
  return must(await q.order("created_at", { ascending: false })) as RewardUse[];
}
/** completed court bookings of an account (approved, time passed, made while signed in) */
export async function completedBookings(userId: string): Promise<number> {
  return must(await db().rpc("loyalty_completed", { p_user: userId })) as number;
}

export const earnedTimes = (r: Pick<Reward, "bookings_needed" | "repeats">, completed: number) =>
  r.repeats ? Math.floor(completed / r.bookings_needed) : completed >= r.bookings_needed ? 1 : 0;

/** a customer's progress and available rewards (active rewards only) */
export async function customerLoyalty(userId: string): Promise<Loyalty> {
  const [rewards, completed, uses] = await Promise.all([getRewards({ activeOnly: true }), completedBookings(userId), getRewardUses({ userId })]);
  return {
    completed,
    rewards: rewards.map((r) => {
      const earned = earnedTimes(r, completed);
      const used = uses.filter((u) => u.reward_id === r.id && u.live).length;
      const toNext = r.repeats ? r.bookings_needed - (completed % r.bookings_needed) : earned ? null : r.bookings_needed - completed;
      return { id: r.id, label: r.label, text: rewardText(r), needed: r.bookings_needed, repeats: r.repeats, earned, used, available: Math.max(0, earned - used), toNext };
    }),
  };
}

/** one booking in the cart: its fees and what is left to pay after any promo code */
export type RewardItem = { courtFee: number; equipmentFee: number; hours: number; left: number };
export type RewardCheck = { ok: true; reward: Reward; discount: number; split: number[]; applied: AppliedReward } | { ok: false; error: string };

/** spread `total` over items in proportion to their room (whole pesos; the rest goes to the first ones with room) */
function spread(total: number, room: number[]): number[] {
  const sum = room.reduce((a, x) => a + x, 0);
  const out = room.map((x) => (sum ? Math.floor((total * x) / sum) : 0));
  let rest = total - out.reduce((a, x) => a + x, 0);
  for (let i = 0; i < out.length && rest > 0; i++) { const add = Math.min(rest, room[i] - out[i]); out[i] += add; rest -= add; }
  return out;
}

/** Checks a reward for a signed-in customer's cart. `split`: the reward's ₱ on each booking. */
export async function checkReward(rewardId: string, userId: string | null, items: RewardItem[]): Promise<RewardCheck> {
  if (!userId) return { ok: false, error: "Sign in to use your loyalty rewards." };
  const r = (await db().from("loyalty_rewards").select("*").eq("id", rewardId).eq("branch_id", BRANCH_ID).eq("deleted", false).maybeSingle()).data as Reward | null;
  if (!r || !r.active) return { ok: false, error: "This reward isn't available any more." };
  const mine = (await customerLoyalty(userId)).rewards.find((x) => x.id === r.id);
  if (!mine?.available) return { ok: false, error: "You haven't earned this reward yet, or you've already used it." };

  const room = items.map((it) => Math.max(0, it.left));
  let split: number[];
  let note = "";
  if (r.kind === "hours") {
    // the first hours in the cart are free (court fee only; entry fees and equipment are still charged)
    let hoursLeft = r.value ?? 0;
    split = items.map((it, i) => {
      const take = Math.min(hoursLeft, it.hours);
      hoursLeft -= take;
      return it.hours ? Math.min(room[i], Math.round((it.courtFee * take) / it.hours)) : 0;
    });
    const freeHrs = (r.value ?? 0) - hoursLeft;
    if (hoursLeft > 0 && freeHrs > 0) note = `Your cart has ${freeHrs} hour${freeHrs === 1 ? "" : "s"}, so only ${freeHrs} of the ${r.value} free hours are used.`;
    else note = "Court fee only. Entry fees and equipment are still charged.";
  } else if (r.kind === "equipment") {
    split = items.map((it, i) => Math.min(room[i], it.equipmentFee));
    if (!split.some((x) => x > 0)) return { ok: false, error: "There is no equipment rental in this booking to make free." };
  } else {
    const sub = room.reduce((a, x) => a + x, 0);
    let d = r.kind === "percent" ? Math.floor((sub * (r.value ?? 0)) / 100) : (r.value ?? 0);
    if (r.kind === "percent" && r.max_discount) d = Math.min(d, r.max_discount);
    d = Math.min(d, sub);
    split = spread(d, room);
  }
  const discount = split.reduce((a, x) => a + x, 0);
  if (discount <= 0) return { ok: false, error: "This reward doesn't take anything off this booking." };
  return { ok: true, reward: r, discount, split, applied: { id: r.id, label: r.label || rewardText(r), discount, note } };
}

/** reserve a use (locks the customer's row, so the same reward can't be used twice at once); returns the use's id */
export async function reserveReward(r: Reward, userId: string, discount: number): Promise<string> {
  try {
    return must(await db().rpc("redeem_reward", { p_reward: r.id, p_user: userId, p_discount: discount })) as string;
  } catch (e) {
    if (dbErrorIs(e, "reward_used")) throw new RewardError("You've already used this reward.");
    if (dbErrorIs(e, "reward_unavailable")) throw new RewardError("This reward isn't available any more.");
    throw e;
  }
}
export async function linkReward(useId: string, orderId: string) {
  must(await db().from("reward_redemptions").update({ order_id: orderId }).eq("id", useId));
}
export async function releaseReward(useId: string) {
  await db().from("reward_redemptions").delete().eq("id", useId);
}
