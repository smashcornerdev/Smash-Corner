import "server-only";
import { BRANCH_ID, HOLD_MINUTES, PAY_HOURS } from "../config";
import { db, dbErrorIs, must } from "../supabase";
import { courtById, getActiveMethods, getCourts, getEquipment } from "../catalog";
import { dayStates, equipmentFree } from "../availability";
import { priceBooking } from "../pricing";
import { payUrl } from "../links";
import { logAction } from "../log";
import { uploadReceipt } from "../storage";
import { bookingViews } from "./views";
import { releaseHours } from "./waitlist";
import { recordBookings, unrecord } from "../sheets";
import { withinReminder } from "../time";
import { checkPromo, linkUse, PromoError, releaseUse, reserveUse } from "../promo";
import { checkReward, linkReward, releaseReward, reserveReward, RewardError } from "../loyalty";
import * as M from "../email/messages";
import type { Admin, Booking, Equipment, Hold, Order, WaitlistEntry } from "../types";

/* Court booking lifecycle (spec §6, §8):
   cart hold → pending request → (approve) awaiting payment → (pay) verify → (confirm) approved
   with reject / unpaid / cancel branches. One checkout = one order, reviewed and paid together. */

export class FlowError extends Error {}

/* ---------- cart ---------- */
export type CartInput = {
  courtId: string; date: string; hours: number[]; players: number; equipment: Equipment;
  name: string; email: string; phone: string; claimToken?: { waitlistId: string };
};

export async function addToCart(session: string, inp: CartInput): Promise<Hold> {
  const court = await courtById(inp.courtId);
  if (!court) throw new FlowError("Choose a court.");
  if (inp.players < court.min_players || inp.players > court.max_players)
    throw new FlowError(`Players must be between ${court.min_players} and ${court.max_players}.`);

  let claim: WaitlistEntry | null = null;
  if (inp.claimToken) {
    claim = (await db().from("waitlist").select("*").eq("id", inp.claimToken.waitlistId).maybeSingle()).data as WaitlistEntry | null;
    if (!claim || claim.status !== "notified" || new Date(claim.claim_expires_at!).getTime() <= Date.now())
      throw new FlowError("This claim link has expired.");
  }
  const states = await dayStates(court.id, inp.date, session, claim?.id ?? null);
  if (inp.hours.some((h) => states[h] !== "open")) throw new FlowError("One of your slots was just taken. Pick another time.");

  const items = await getEquipment();
  const eq: Equipment = {};
  for (const [id, q] of Object.entries(inp.equipment)) {
    const it = items.find((i) => i.id === id);
    if (it && it.type === court.type && q > 0) eq[id] = Math.floor(q);
  }
  const free = await equipmentFree(inp.date, inp.hours);
  const over = Object.keys(eq).find((k) => eq[k] > (free[k] ?? 0));
  if (over) throw new FlowError(`Not enough ${items.find((i) => i.id === over)?.name ?? over} free for that time.`);

  const price = priceBooking(court, inp.hours.length, inp.players, eq, items);
  const expires = claim?.claim_expires_at ?? new Date(Date.now() + HOLD_MINUTES * 60e3).toISOString();
  try {
    const id = must(await db().rpc("create_hold", {
      p_session: session, p_court: court.id, p_date: inp.date, p_hours: [...inp.hours].sort((a, b) => a - b),
      p_players: inp.players, p_equipment: eq, p_court_fee: price.courtFee, p_entry_fee: price.entryFee, p_equipment_fee: price.equipmentFee,
      p_total: price.total, p_name: inp.name, p_email: inp.email, p_phone: inp.phone, p_expires: expires, p_waitlist_id: claim?.id ?? null,
    })) as string;
    return must(await db().from("holds").select("*").eq("id", id).single()) as Hold;
  } catch (e) {
    if (dbErrorIs(e, "slot_taken")) throw new FlowError("One of your slots was just taken. Pick another time.");
    throw e;
  }
}

export async function getCart(session: string | null): Promise<Hold[]> {
  if (!session) return [];
  return must(await db().from("holds").select("*").eq("session_id", session).gt("expires_at", new Date().toISOString()).order("created_at")) as Hold[];
}

export async function removeFromCart(session: string, holdId: string) {
  const h = (await db().from("holds").select("*").eq("id", holdId).eq("session_id", session).maybeSingle()).data as Hold | null;
  if (!h) return;
  await db().from("holds").delete().eq("id", h.id);
  if (h.waitlist_id) await db().from("waitlist").update({ status: "expired" }).eq("id", h.waitlist_id);
  await releaseHours(h.court_id, h.date, h.hours);
}

/** the promo code check for the cart (spec §21.4): each held booking is one item, priced at its total */
export async function checkCartPromo(session: string, code: string, userId: string | null) {
  const cart = await getCart(session);
  if (!cart.length) throw new FlowError("Your cart is empty, or your holds expired. Please pick your times again.");
  return { cart, check: await checkPromo(code, { for: "court", items: cart.map((h) => ({ date: h.date, amount: h.total })), email: cart[0].email, userId }) };
}

/** the loyalty reward check for the cart (spec §21.3), after the promo code's discount (if it applies) */
export async function checkCartReward(session: string, rewardId: string, promoCode: string, userId: string | null) {
  const cart = await getCart(session);
  if (!cart.length) throw new FlowError("Your cart is empty, or your holds expired. Please pick your times again.");
  const promo = promoCode.trim() ? await checkPromo(promoCode, { for: "court", items: cart.map((h) => ({ date: h.date, amount: h.total })), email: cart[0].email, userId }) : null;
  const promoSplit = promo?.ok ? promo.split : cart.map(() => 0);
  const items = cart.map((h, i) => ({ courtFee: h.court_fee, equipmentFee: h.equipment_fee, hours: h.hours.length, left: h.total - promoSplit[i] }));
  return { cart, promo, check: await checkReward(rewardId, userId, items) };
}

/** "Send booking request": the cart becomes one order of pending bookings. `userId`: the signed-in customer's account, if any
 *  (spec §21.1). `promoCode`: a promo code to apply (spec §21.4); if it no longer applies, nothing is sent and PromoError says why.
 *  `rewardId`: a loyalty reward to use (spec §21.3, signed-in customers); if it no longer applies, RewardError says why. */
export async function submitRequest(session: string, userId: string | null = null, promoCode = "", rewardId = ""): Promise<{ orderId: string; refs: string[] }> {
  let cart = await getCart(session);
  if (!cart.length) throw new FlowError("Your cart is empty, or your holds expired. Please pick your times again.");
  let promo: { useId: string; code: string; discount: number; byHold: Map<string, number> } | null = null;
  if (promoCode.trim()) {
    const r = await checkCartPromo(session, promoCode, userId);
    if (!r.check.ok) throw new PromoError(r.check.error);
    cart = r.cart;
    const useId = await reserveUse(r.check.promo, cart[0].email, userId, r.check.discount);
    promo = { useId, code: r.check.promo.code, discount: r.check.discount, byHold: new Map(cart.map((h, i) => [h.id, r.check.ok ? r.check.split[i] : 0])) };
  }
  let reward: { useId: string; id: string; label: string; discount: number; byHold: Map<string, number> } | null = null;
  if (rewardId) {
    try {
      const items = cart.map((h) => ({ courtFee: h.court_fee, equipmentFee: h.equipment_fee, hours: h.hours.length, left: h.total - (promo?.byHold.get(h.id) ?? 0) }));
      const c = await checkReward(rewardId, userId, items);
      if (!c.ok) throw new RewardError(c.error);
      const useId = await reserveReward(c.reward, userId!, c.discount);
      reward = { useId, id: c.reward.id, label: c.applied.label, discount: c.discount, byHold: new Map(cart.map((h, i) => [h.id, c.split[i]])) };
    } catch (e) {
      if (promo) await releaseUse(promo.useId);
      throw e;
    }
  }
  const who = cart[0];
  const free = cart.reduce((a, h) => a + h.total, 0) - (promo?.discount ?? 0) - (reward?.discount ?? 0) <= 0;
  let orderId: string;
  try {
    orderId = must(await db().rpc("submit_cart", { p_session: session, p_name: who.name, p_email: who.email, p_phone: who.phone, p_free: free })) as string;
  } catch (e) {
    if (promo) await releaseUse(promo.useId);
    if (reward) await releaseReward(reward.useId);
    if (dbErrorIs(e, "cart_empty")) throw new FlowError("Your holds expired. Please pick your times again.");
    throw e;
  }
  if (userId) must(await db().from("orders").update({ user_id: userId }).eq("id", orderId));
  if (promo || reward) {
    // submit_cart adds the bookings in date-then-start-hour order; match each to its hold to take off that hold's share
    const made = await orderBookings(orderId);
    const holdOf = (b: Booking) => cart.find((h) => h.court_id === b.court_id && h.date === b.date && h.hours.join() === [...b.hours].join());
    for (const b of made) {
      const id = holdOf(b)?.id ?? "";
      const d = Math.min(b.total, promo?.byHold.get(id) ?? 0);
      const rd = Math.min(b.total - d, reward?.byHold.get(id) ?? 0);
      if (d > 0 || rd > 0) must(await db().from("bookings").update({ discount: d, reward_discount: rd, total: b.total - d - rd }).eq("id", b.id));
    }
    if (promo) {
      must(await db().from("orders").update({ promo_code: promo.code, discount: promo.discount }).eq("id", orderId));
      await linkUse(promo.useId, { order_id: orderId });
    }
    if (reward) {
      must(await db().from("orders").update({ reward_id: reward.id, reward_label: reward.label, reward_discount: reward.discount }).eq("id", orderId));
      await linkReward(reward.useId, orderId);
    }
  }
  const l = await orderBookings(orderId);
  const views = await bookingViews(l);
  await M.mailRequestReceived(who, views, free);
  await M.mailAdminNewRequest(who, views);
  return { orderId, refs: l.map((b) => b.ref) };
}

/* ---------- loading ---------- */
export async function orderBookings(orderId: string, status?: string): Promise<Booking[]> {
  let q = db().from("bookings").select("*").eq("order_id", orderId);
  if (status) q = q.eq("status", status);
  return must(await q.order("date").order("created_at")) as Booking[];
}
export async function getOrder(orderId: string): Promise<Order | null> {
  return (await db().from("orders").select("*").eq("id", orderId).maybeSingle()).data as Order | null;
}
async function bookingAndSiblings(bookingId: string) {
  const b = (await db().from("bookings").select("*").eq("id", bookingId).eq("branch_id", BRANCH_ID).maybeSingle()).data as Booking | null;
  if (!b) throw new FlowError("Booking not found.");
  const l = await orderBookings(b.order_id, b.status);
  const order = (await getOrder(b.order_id))!;
  return { b, l, order };
}

/* ---------- admin: approve / confirm / reject ---------- */
/** pending → awaiting payment (₱0 → approved); verify → approved. Acts on the whole order. */
export async function approve(admin: Admin, bookingId: string): Promise<string> {
  const { b, l, order } = await bookingAndSiblings(bookingId);
  const refs = l.map((x) => x.ref).join(", ");
  const ord = l.length > 1 ? ` (order of ${l.length})` : "";
  const views = await bookingViews(l);
  const total = l.reduce((a, x) => a + x.total, 0);

  if (b.status === "pending" && total > 0) {
    const now = new Date(), due = new Date(now.getTime() + PAY_HOURS * 3600e3).toISOString();
    must(await db().from("orders").update({ approved_at: now.toISOString(), pay_due_at: due }).eq("id", order.id));
    must(await db().from("bookings").update({ status: "awaiting" }).in("id", l.map((x) => x.id)));
    for (const x of l) await logAction(admin, "Request approved", x.ref, "Waiting for payment" + ord);
    await M.mailPleasePay("court", order, views, due, await getActiveMethods(), payUrl("court", order.id, due));
    return `${refs} approved. Customer emailed the payment details (24 hours to pay).`;
  }
  if (b.status !== "pending" && b.status !== "verify") throw new FlowError("This booking can't be approved now.");
  const paid = b.status === "verify";
  must(await db().from("bookings").update({ status: "approved" }).in("id", l.map((x) => x.id)));
  // starting within 24 h: the confirmation email doubles as the reminder
  const soon = l.filter((x) => startsWithinReminder(x.date, x.hours)).map((x) => x.id);
  if (soon.length) must(await db().from("bookings").update({ reminded_at: new Date().toISOString() }).in("id", soon));
  for (const x of l) await logAction(admin, paid ? "Payment verified" : "Approved", x.ref, (paid ? "Booking confirmed" : "No payment needed") + ord);
  await M.mailConfirmed(order, views, paid);
  await recordBookings(l.map((x) => x.id));
  return `${refs} confirmed. Customer emailed.`;
}

/** pending (nothing paid) or verify (refunded in full) → rejected */
export async function reject(admin: Admin, bookingId: string, reason: string): Promise<string> {
  const { b, l, order } = await bookingAndSiblings(bookingId);
  if (b.status !== "pending" && b.status !== "verify") throw new FlowError("This booking can't be rejected now.");
  const paid = b.status === "verify";
  must(await db().from("bookings").update({ status: "rejected", reason, refund_pct: paid ? 100 : null }).in("id", l.map((x) => x.id)));
  for (const x of l) await logAction(admin, paid ? "Payment rejected" : "Request rejected", x.ref, reason + (l.length > 1 ? ` (order of ${l.length})` : ""));
  await M.mailRejected(order, await bookingViews(l), reason, paid);
  for (const x of l) await releaseHours(x.court_id, x.date, x.hours);
  return `${l.map((x) => x.ref).join(", ")} rejected. Customer emailed.`;
}

/** approved → cancelled (reason required, refund per policy §17) */
export async function cancel(admin: Admin, bookingId: string, reason: string, refundPct: number): Promise<string> {
  const b = (await db().from("bookings").select("*").eq("id", bookingId).single()).data as Booking;
  if (b.status !== "approved") throw new FlowError("Only confirmed bookings can be cancelled.");
  must(await db().from("bookings").update({ status: "cancelled", reason, refund_pct: refundPct }).eq("id", b.id));
  await logAction(admin, "Cancelled", b.ref, reason);
  await M.mailCancelled(b, (await bookingViews([b]))[0], reason, refundPct);
  await releaseHours(b.court_id, b.date, b.hours);
  await unrecord("court", [b.ref]);
  return `${b.ref} cancelled. Customer emailed.`;
}

/** edit / reschedule a confirmed booking: court, date, time, players, equipment */
export async function edit(admin: Admin, bookingId: string, n: { courtId: string; date: string; hours: number[]; players: number; equipment: Equipment }): Promise<string> {
  const b = (await db().from("bookings").select("*").eq("id", bookingId).single()).data as Booking;
  if (b.status !== "approved") throw new FlowError("Only confirmed bookings can be edited.");
  const court = await courtById(n.courtId);
  if (!court) throw new FlowError("Choose a court.");
  if (!n.hours.length) throw new FlowError("Choose at least one time slot.");
  if (n.players < court.min_players || n.players > court.max_players) throw new FlowError(`Players must be between ${court.min_players} and ${court.max_players}.`);
  const states = await dayStates(court.id, n.date, null);
  const own = new Set(b.court_id === court.id && b.date === n.date ? b.hours : []);
  if (n.hours.some((h) => states[h] !== "open" && !(own.has(h) && states[h] === "taken"))) throw new FlowError("One of the chosen slots is no longer available.");
  const items = await getEquipment();
  const free = await equipmentFree(n.date, n.hours, { excludeBooking: b.id });
  const over = Object.keys(n.equipment).find((k) => n.equipment[k] > (free[k] ?? 0));
  if (over) throw new FlowError(`Not enough ${items.find((i) => i.id === over)?.name} free for that time.`);

  const old = { court_id: b.court_id, date: b.date, hours: b.hours, total: b.total };
  try {
    must(await db().rpc("move_booking", { p_booking: b.id, p_court: court.id, p_date: n.date, p_hours: [...n.hours].sort((x, y) => x - y) }));
  } catch (e) {
    if (dbErrorIs(e, "slot_taken")) throw new FlowError("One of the chosen slots is no longer available.");
    throw e;
  }
  const price = priceBooking(court, n.hours.length, n.players, n.equipment, items);
  // a new start time gets its own reminder, unless it is already within the reminder window
  const moved = old.date !== n.date || Math.min(...old.hours) !== Math.min(...n.hours);
  const reminder = moved ? { reminded_at: startsWithinReminder(n.date, n.hours) ? new Date().toISOString() : null } : {};
  // promo and loyalty reward discounts stay with the booking (never more than its new price, spec §21.3, §21.4)
  const discount = Math.min(b.discount ?? 0, price.total);
  const rewardDiscount = Math.min(b.reward_discount ?? 0, price.total - discount);
  must(await db().from("bookings").update({ players: n.players, equipment: n.equipment, court_fee: price.courtFee, entry_fee: price.entryFee, equipment_fee: price.equipmentFee, discount, reward_discount: rewardDiscount, total: price.total - discount - rewardDiscount, ...reminder }).eq("id", b.id));
  const nb = (await db().from("bookings").select("*").eq("id", b.id).single()).data as Booking;
  const courts = await getCourts();
  await logAction(admin, "Edited", b.ref, `Now ${court.name}, ${n.date} ${n.hours.join(",")}`);
  await M.mailEdited(nb, (await bookingViews([nb]))[0], { court: courts.find((c) => c.id === old.court_id)?.name ?? old.court_id, date: old.date, hours: old.hours, total: old.total });
  const freed = old.court_id !== nb.court_id || old.date !== nb.date ? old.hours : old.hours.filter((h) => !nb.hours.includes(h));
  await releaseHours(old.court_id, old.date, freed);
  await recordBookings([b.id]);
  return `${b.ref} updated. Customer emailed.`;
}

/* ---------- customer: pay after approval ---------- */
export async function submitPayment(orderId: string, methodId: string, payRef: string, file: File): Promise<void> {
  const order = await getOrder(orderId);
  const l = await orderBookings(orderId, "awaiting");
  if (!order || !l.length) throw new FlowError("This request can no longer be paid.");
  if (order.pay_due_at && new Date(order.pay_due_at).getTime() <= Date.now()) throw new FlowError("The payment window has ended.");
  const method = (await getActiveMethods()).find((m) => m.id === methodId);
  if (!method) throw new FlowError("Choose how you paid.");
  if (payRef.trim().length < 4) throw new FlowError("Enter the reference number from your receipt.");
  const path = await uploadReceipt(file, `orders/${orderId}`);
  must(await db().from("orders").update({ method_id: method.id, method_name: method.name, pay_ref: payRef.trim(), proof_path: path, paid_at: new Date().toISOString() }).eq("id", orderId));
  must(await db().from("bookings").update({ status: "verify" }).in("id", l.map((x) => x.id)));
  const views = await bookingViews(l);
  await M.mailPaymentReceived("court", order, views);
  await M.mailAdminVerify("court", order, views, method.name, payRef.trim());
}


/* the cron reminders (24 h before) run in the tick Edge Function: supabase/functions/tick/jobs.ts */
const startsWithinReminder = (date: string, hours: number[]) => withinReminder(date, Math.min(...hours));
