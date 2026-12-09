import "server-only";
import { BRANCH_ID } from "./config";
import { db, dbErrorIs, must } from "./supabase";
import { fmtDate, todayKey, weekday } from "./time";
import { peso } from "./format";
import { daysPhrase, PROMO_FOR, type AppliedPromo, type Promo, type PromoState } from "./promoText";

/* Promo codes (spec §21.4): the checks at checkout, reserving a use, and the admin list's numbers. */
export class PromoError extends Error {}

export type PromoUse = {
  id: string; promo_id: string; order_id: string | null; reg_id: string | null; email: string; user_id: string | null;
  discount: number; created_at: string; live: boolean;
};

export const normCode = (s: string) => s.trim().toUpperCase().replace(/\s+/g, "");

export async function getPromos(): Promise<Promo[]> {
  return must(await db().from("promo_codes").select("*").eq("branch_id", BRANCH_ID).eq("deleted", false).order("created_at", { ascending: false })) as Promo[];
}
export async function getUses(promoIds: string[]): Promise<PromoUse[]> {
  if (!promoIds.length) return [];
  return must(await db().from("promo_uses").select("*").in("promo_id", promoIds).order("created_at", { ascending: false })) as PromoUse[];
}

export function promoState(p: Promo, liveUses: number): PromoState {
  if (!p.active) return "paused";
  const t = todayKey();
  if (p.ends_on && p.ends_on < t) return "expired";
  if (p.starts_on > t) return "scheduled";
  if (p.max_uses && liveUses >= p.max_uses) return "used up";
  return "active";
}

/** one thing being paid for: a court booking (its date and price) or a class registration */
export type PromoItem = { date: string; amount: number };
export type PromoCheck =
  | { ok: true; promo: Promo; discount: number; split: number[]; applied: AppliedPromo }
  | { ok: false; error: string };

/** Checks a code against a checkout. `split`: the discount on each item (0 for items on days the code doesn't cover). */
export async function checkPromo(rawCode: string, ctx: { for: "court" | "class"; items: PromoItem[]; email: string; userId: string | null }): Promise<PromoCheck> {
  const code = normCode(rawCode);
  if (!code) return { ok: false, error: "Enter a promo code." };
  const p = (await db().from("promo_codes").select("*").eq("branch_id", BRANCH_ID).eq("code", code).eq("deleted", false).maybeSingle()).data as Promo | null;
  if (!p) return { ok: false, error: "That promo code isn't valid." };
  const uses = (await getUses([p.id])).filter((u) => u.live);
  const st = promoState(p, uses.length);
  // a paused code reads like one that doesn't exist (v7.31)
  if (st === "paused") return { ok: false, error: "That promo code isn't valid." };
  if (st === "expired") return { ok: false, error: "This promo code has expired." };
  if (st === "scheduled") return { ok: false, error: `This promo code starts on ${fmtDate(p.starts_on)}.` };
  if (st === "used up") return { ok: false, error: "This promo code has reached its usage limit." };
  if (p.applies_to !== "both" && p.applies_to !== ctx.for) return { ok: false, error: `This code can only be used for ${PROMO_FOR[p.applies_to].toLowerCase()}.` };
  if (p.audience === "accounts" && !ctx.userId) return { ok: false, error: "This code is for customers with an account. Sign in to use it." };
  const email = ctx.email.trim().toLowerCase();
  if (!email) return { ok: false, error: "Enter your email first." };
  const mine = uses.filter((u) => u.email === email || (ctx.userId && u.user_id === ctx.userId)).length;
  if (mine >= p.per_customer) return { ok: false, error: p.per_customer > 1 ? `You've already used this code ${p.per_customer} times.` : "You've already used this code." };

  const fits = ctx.items.map((it) => !p.days || p.days.includes(weekday(it.date)));
  const sub = ctx.items.reduce((a, it, i) => a + (fits[i] ? it.amount : 0), 0);
  if (!fits.some(Boolean)) return { ok: false, error: `This code is only for ${ctx.for === "court" ? "bookings" : "classes and events"} on ${daysPhrase(p.days)}.` };
  if (p.min_spend && sub < p.min_spend) return { ok: false, error: `Spend at least ${peso(p.min_spend)} to use this code.` };
  let discount = p.kind === "percent" ? Math.floor((sub * p.value) / 100) : p.value;
  if (p.kind === "percent" && p.max_discount) discount = Math.min(discount, p.max_discount);
  discount = Math.min(discount, sub);
  if (discount <= 0) return { ok: false, error: "This code doesn't take anything off this booking." };

  // spread over the items it covers, in proportion to their price (whole pesos; the rest goes to the first ones with room)
  const split = ctx.items.map((it, i) => (fits[i] && sub ? Math.floor((discount * it.amount) / sub) : 0));
  let rest = discount - split.reduce((a, x) => a + x, 0);
  for (let i = 0; i < split.length && rest > 0; i++) if (fits[i]) { const add = Math.min(rest, ctx.items[i].amount - split[i]); split[i] += add; rest -= add; }

  const partly = fits.some((f) => !f);
  const note = partly ? `Only bookings on ${daysPhrase(p.days)} get the discount.` : "";
  return { ok: true, promo: p, discount, split, applied: { code: p.code, label: p.label, discount, note } };
}

/** reserve a use (locks the code, so the last use can't be taken twice); returns the use's id */
export async function reserveUse(p: Promo, email: string, userId: string | null, discount: number): Promise<string> {
  try {
    return must(await db().rpc("redeem_promo", { p_promo: p.id, p_email: email.trim().toLowerCase(), p_user: userId, p_discount: discount })) as string;
  } catch (e) {
    if (dbErrorIs(e, "promo_used_up")) throw new PromoError("This promo code has just reached its usage limit.");
    if (dbErrorIs(e, "promo_already_used")) throw new PromoError("You've already used this code.");
    if (dbErrorIs(e, "promo_unavailable")) {
      // changed since it was applied: paused or deleted reads as invalid; otherwise its dates no longer cover today
      const now = (await db().from("promo_codes").select("active, deleted, starts_on").eq("id", p.id).maybeSingle()).data as { active: boolean; deleted: boolean; starts_on: string } | null;
      if (!now || now.deleted || !now.active) throw new PromoError("That promo code isn't valid.");
      throw new PromoError(now.starts_on > todayKey() ? `This promo code starts on ${fmtDate(now.starts_on)}.` : "This promo code has expired.");
    }
    throw e;
  }
}
export async function linkUse(useId: string, to: { order_id: string } | { reg_id: string }) {
  must(await db().from("promo_redemptions").update(to).eq("id", useId));
}
export async function releaseUse(useId: string) {
  await db().from("promo_redemptions").delete().eq("id", useId);
}
