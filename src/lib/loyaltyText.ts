import { peso } from "./format";

/* Loyalty rewards (spec §21.3): the shapes and wording shared by the admin tab, checkout and My account (safe on the client). */
export type RewardKind = "hours" | "percent" | "amount" | "equipment";
export type Reward = {
  id: string; label: string; bookings_needed: number; kind: RewardKind; value: number | null; max_discount: number | null;
  repeats: boolean; active: boolean; created_by: string; created_at: string;
};

export const REWARD_KIND: Record<RewardKind, string> = {
  hours: "Free court hours", percent: "Percent off (%)", amount: "Fixed amount off (₱)", equipment: "Free equipment rental",
};

/** "2 free court hours", "10% off (up to ₱300)", "₱200 off", "Free equipment rental" */
export function rewardText(r: Pick<Reward, "kind" | "value" | "max_discount">): string {
  const v = r.value ?? 0;
  if (r.kind === "hours") return `${v} free court hour${v === 1 ? "" : "s"}`;
  if (r.kind === "percent") return `${v}% off${r.max_discount ? ` (up to ${peso(r.max_discount)})` : ""}`;
  if (r.kind === "amount") return `${peso(v)} off`;
  return "Free equipment rental";
}
/** "after 10 completed bookings" / "every 10 completed bookings" */
export const earnText = (r: Pick<Reward, "bookings_needed" | "repeats">) =>
  `${r.repeats ? "every" : "after"} ${r.bookings_needed} completed booking${r.bookings_needed === 1 ? "" : "s"}`;

/** a reward as one customer sees it */
export type MyReward = {
  id: string; label: string; text: string; needed: number; repeats: boolean;
  earned: number; used: number; available: number;
  /** completed bookings still needed to earn it (again); null once a one-time reward is earned */
  toNext: number | null;
};
export type Loyalty = { completed: number; rewards: MyReward[] };

/** what checkout shows once a reward is chosen */
export type AppliedReward = { id: string; label: string; discount: number; note: string };

/** progress toward the closest reward: "4 completed bookings. 6 more to earn 1 free court hour." ("" when none is left to earn) */
export function progressLine(l: Loyalty): string {
  const next = l.rewards.filter((r) => r.toNext != null).sort((a, b) => a.toNext! - b.toNext!)[0];
  if (!next) return "";
  return `${l.completed} completed booking${l.completed === 1 ? "" : "s"}. ${next.toNext} more to earn ${next.text}.`;
}
