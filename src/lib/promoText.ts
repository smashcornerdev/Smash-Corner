import { peso } from "./format";

/* Promo codes (spec §21.4): the shapes and wording shared by the admin tab and checkout (safe on the client). */
export type PromoKind = "percent" | "amount";
export type PromoFor = "court" | "class" | "both";
export type PromoAudience = "everyone" | "accounts";
export type Promo = {
  id: string; code: string; label: string; kind: PromoKind; value: number; max_discount: number | null;
  applies_to: PromoFor; audience: PromoAudience; days: number[] | null; min_spend: number | null;
  starts_on: string; ends_on: string | null; max_uses: number | null; per_customer: number;
  active: boolean; created_by: string; created_at: string;
};
export type PromoState = "active" | "scheduled" | "paused" | "expired" | "used up";

export const PROMO_FOR: Record<PromoFor, string> = { court: "Court bookings", class: "Classes & events", both: "Court bookings and classes & events" };
export const PROMO_WHO: Record<PromoAudience, string> = { everyone: "Everyone", accounts: "Customers with an account" };
export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const WEEKDAYS = [1, 2, 3, 4, 5], WEEKENDS = [0, 6];

const same = (a: number[], b: number[]) => a.length === b.length && a.every((x) => b.includes(x));
/** "Every day", "Weekdays (Mon–Fri)", "Weekends (Sat–Sun)" or "Mon, Wed, Fri" */
export function daysText(days: number[] | null): string {
  if (!days || days.length >= 7) return "Every day";
  if (same(days, WEEKDAYS)) return "Weekdays (Mon–Fri)";
  if (same(days, WEEKENDS)) return "Weekends (Sat–Sun)";
  return [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => DAY_SHORT[d]).join(", ");
}
/** the same, mid-sentence: "weekends (Sat–Sun)", "Mon, Wed" */
export const daysPhrase = (days: number[] | null) => { const t = daysText(days); return /^(Every|Week)/.test(t) ? t[0].toLowerCase() + t.slice(1) : t; };
/** "20% off (up to ₱300)" or "₱100 off" */
export const discountText = (p: Pick<Promo, "kind" | "value" | "max_discount">) =>
  p.kind === "percent" ? `${p.value}% off${p.max_discount ? ` (up to ${peso(p.max_discount)})` : ""}` : `${peso(p.value)} off`;

/** what checkout shows once a code is accepted */
export type AppliedPromo = { code: string; label: string; discount: number; note: string };
