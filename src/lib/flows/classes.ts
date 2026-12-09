import "server-only";
import { BRANCH_ID, PAY_HOURS } from "../config";
import { db, dbErrorIs, must } from "../supabase";
import { getActiveMethods, getCourts } from "../catalog";
import { payUrl } from "../links";
import { logAction } from "../log";
import { uploadReceipt } from "../storage";
import { hourTs, withinReminder } from "../time";
import { regView } from "./views";
import { FlowError } from "./bookings";
import { checkPromo, linkUse, PromoError, releaseUse, reserveUse } from "../promo";
import { recordRegs, unrecord } from "../sheets";
import * as M from "../email/messages";
import type { Admin, ClassReg, ClassRow } from "../types";
import type { BookableClass } from "@/components/book/ClassRegistration";

/* Class / event registration (spec §6, §7): same approve-then-pay lifecycle as bookings, one participant each. */

export type ClassState = "open" | "full" | "closed" | "done" | "cancelled";
const LIVE = ["pending", "awaiting", "verify", "approved"];

export function classState(k: ClassRow, taken: number): ClassState {
  if (k.status === "cancelled") return "cancelled";
  if (hourTs(k.date, k.start_hour) <= Date.now()) return "done";
  if (k.status !== "open" || Date.now() >= new Date(k.deadline).getTime()) return "closed";
  return taken < k.capacity ? "open" : "full";
}

export type ClassWithCounts = { k: ClassRow; taken: number; rented: number; notConfirmed: number; all: number; state: ClassState };

export async function classesWithCounts(filter: { bookable?: boolean } = {}): Promise<ClassWithCounts[]> {
  const classes = must(await db().from("classes").select("*").eq("branch_id", BRANCH_ID).order("date").order("start_hour")) as ClassRow[];
  if (!classes.length) return [];
  const regs = must(await db().from("class_registrations").select("class_id, status, rent").in("class_id", classes.map((k) => k.id))) as Pick<ClassReg, "class_id" | "status" | "rent">[];
  const rows = classes.map((k) => {
    const live = regs.filter((r) => r.class_id === k.id && LIVE.includes(r.status));
    return {
      k, taken: live.length, rented: live.filter((r) => r.rent).length, notConfirmed: live.filter((r) => r.status !== "approved").length,
      all: regs.filter((r) => r.class_id === k.id).length, state: classState(k, live.length),
    };
  });
  return filter.bookable ? rows.filter((r) => r.state === "open" || r.state === "full") : rows;
}

/** Book page → Class / event tab list (sent with the page when it opens on that tab, otherwise fetched from /api/classes on first click) */
export async function bookableClasses(): Promise<BookableClass[]> {
  const [courts, rows] = await Promise.all([getCourts(), classesWithCounts({ bookable: true })]);
  return rows.map(({ k, taken, rented, state }) => {
    const c = courts.find((x) => x.id === k.court_id);
    return {
      id: k.id, title: k.title, court: c?.name ?? k.court_id, date: k.date, start: k.start_hour, end: k.end_hour, deadline: k.deadline,
      fee: k.fee, rentalFee: k.rental_fee, rentalLeft: Math.max(0, k.rental_qty - rented), rentalItem: c?.type === "tennis" ? "Tennis Racket" : "Pickleball Paddle",
      seatsLeft: Math.max(0, k.capacity - taken), capacity: k.capacity, full: state === "full",
    };
  });
}
/** "N open" badge on the Class / event tab: just the number, so the class list itself still loads only when the tab is opened */
export async function openClassCount(): Promise<number> {
  return (await classesWithCounts({ bookable: true })).filter((r) => r.state === "open").length;
}

type RegInput = { classId: string; name: string; nickname: string; age: number; email: string; phone: string; rent: boolean };

/** the promo code check for a class registration (spec §21.4): one item, the class's date and fee (+ rental) */
export async function checkClassPromo(inp: Pick<RegInput, "classId" | "email" | "rent">, code: string, userId: string | null) {
  const k = (await db().from("classes").select("*").eq("id", inp.classId).eq("branch_id", BRANCH_ID).maybeSingle()).data as ClassRow | null;
  if (!k) throw new FlowError("Choose a class.");
  const amount = k.fee + (inp.rent && k.rental_fee != null ? k.rental_fee : 0);
  return checkPromo(code, { for: "class", items: [{ date: k.date, amount }], email: inp.email, userId });
}

/** `userId`: the signed-in customer's account, if any (spec §21.1). `promoCode`: a promo code to apply (spec §21.4); if it no
 *  longer applies, nothing is saved and PromoError says why. */
export async function register(inp: RegInput, userId: string | null = null, promoCode = "") {
  let promo: { useId: string; code: string; discount: number } | null = null;
  if (promoCode.trim()) {
    const c = await checkClassPromo(inp, promoCode, userId);
    if (!c.ok) throw new PromoError(c.error);
    promo = { useId: await reserveUse(c.promo, inp.email, userId, c.discount), code: c.promo.code, discount: c.discount };
  }
  let id: string;
  try {
    id = must(await db().rpc("register_class", {
      p_class: inp.classId, p_name: inp.name, p_nickname: inp.nickname, p_age: inp.age, p_email: inp.email, p_phone: inp.phone, p_rent: inp.rent,
    })) as string;
  } catch (e) {
    if (promo) await releaseUse(promo.useId);
    if (dbErrorIs(e, "class_closed")) throw new FlowError("Sorry, registration for this class just closed.");
    if (dbErrorIs(e, "class_full")) throw new FlowError("Sorry, this class just filled up.");
    if (dbErrorIs(e, "rental_gone")) throw new FlowError("The last rental was just taken. Choose again.");
    if (dbErrorIs(e, "already_registered")) throw new FlowError("This person is already registered for this class.");
    throw e;
  }
  if (userId) must(await db().from("class_registrations").update({ user_id: userId }).eq("id", id));
  if (promo) {
    const total = (must(await db().from("class_registrations").select("total").eq("id", id).single()) as { total: number }).total;
    const d = Math.min(total, promo.discount);
    must(await db().from("class_registrations").update({ promo_code: promo.code, discount: d, total: total - d }).eq("id", id));
    await linkUse(promo.useId, { reg_id: id });
  }
  const { r, k } = await loadReg(id);
  const v = await regView(r, k);
  await M.mailClassReceived(r, v);
  await M.mailAdminNewClass(v);
  return r;
}

export async function loadReg(id: string) {
  const r = (await db().from("class_registrations").select("*").eq("id", id).maybeSingle()).data as ClassReg | null;
  if (!r) throw new FlowError("Registration not found.");
  const k = (await db().from("classes").select("*").eq("id", r.class_id).single()).data as ClassRow;
  return { r, k };
}

/** pending → awaiting payment (free class → approved); verify → approved */
export async function approveReg(admin: Admin, id: string): Promise<string> {
  const { r, k } = await loadReg(id);
  const v = await regView(r, k);
  if (r.status === "pending" && r.total > 0) {
    const now = new Date(), due = new Date(now.getTime() + PAY_HOURS * 3600e3).toISOString();
    must(await db().from("class_registrations").update({ status: "awaiting", approved_at: now.toISOString(), pay_due_at: due }).eq("id", r.id));
    await logAction(admin, "Class registration approved", r.ref, `${k.title} · ${r.name} · waiting for payment`);
    await M.mailPleasePay("class", r, [v], due, await getActiveMethods(), payUrl("class", r.id, due));
    return `${r.ref} approved. Participant emailed the payment details (24 hours to pay).`;
  }
  if (r.status !== "pending" && r.status !== "verify") throw new FlowError("This registration can't be approved now.");
  const paid = r.status === "verify";
  // starting within 24 h: the confirmation email doubles as the reminder
  must(await db().from("class_registrations").update({ status: "approved", ...(withinReminder(k.date, k.start_hour) ? { reminded_at: new Date().toISOString() } : {}) }).eq("id", r.id));
  await logAction(admin, paid ? "Class payment verified" : "Class registration approved", r.ref, `${k.title} · ${r.name}`);
  await M.mailClassConfirmed(r, v, paid);
  await recordRegs([r.id]);
  return `${r.ref} confirmed. Participant emailed.`;
}

export async function rejectReg(admin: Admin, id: string, reason: string): Promise<string> {
  const { r, k } = await loadReg(id);
  if (r.status !== "pending" && r.status !== "verify") throw new FlowError("This registration can't be rejected now.");
  const paid = r.status === "verify";
  must(await db().from("class_registrations").update({ status: "rejected", reason, refund_pct: paid ? 100 : null }).eq("id", r.id));
  await logAction(admin, "Class registration rejected", r.ref, `${k.title} · ${r.name}${reason ? " · " + reason : ""}`);
  await M.mailClassRejected(r, await regView(r, k), reason, paid);
  return `${r.ref} rejected. Participant emailed.`;
}

export async function submitClassPayment(regId: string, methodId: string, payRef: string, file: File) {
  const { r, k } = await loadReg(regId);
  if (r.status !== "awaiting") throw new FlowError("This registration can no longer be paid.");
  if (r.pay_due_at && new Date(r.pay_due_at).getTime() <= Date.now()) throw new FlowError("The payment window has ended.");
  const method = (await getActiveMethods()).find((m) => m.id === methodId);
  if (!method) throw new FlowError("Choose how you paid.");
  if (payRef.trim().length < 4) throw new FlowError("Enter the reference number from your receipt.");
  const path = await uploadReceipt(file, `classes/${regId}`);
  must(await db().from("class_registrations").update({
    status: "verify", method_id: method.id, method_name: method.name, pay_ref: payRef.trim(), proof_path: path, paid_at: new Date().toISOString(),
  }).eq("id", r.id));
  const v = await regView(r, k);
  await M.mailPaymentReceived("class", r, [v]);
  await M.mailAdminVerify("class", r, [v], method.name, payRef.trim());
}

export async function cancelClass(admin: Admin, classId: string): Promise<string> {
  const k = (await db().from("classes").select("*").eq("id", classId).single()).data as ClassRow;
  const regs = must(await db().from("class_registrations").select("*").eq("class_id", classId).in("status", LIVE)) as ClassReg[];
  must(await db().from("classes").update({ status: "cancelled" }).eq("id", classId));
  for (const r of regs) {
    const paid = r.status === "verify" || r.status === "approved";
    await db().from("class_registrations").update({ status: "cancelled", refund_pct: paid ? 100 : null, reason: "Class cancelled by Smash Corner" }).eq("id", r.id);
    await M.mailClassCancelled(r, await regView(r, k), paid);
  }
  await logAction(admin, "Class cancelled", k.title, `${regs.length} registration(s) cancelled`);
  await unrecord("class", regs.filter((r) => r.status === "approved").map((r) => r.ref));
  return `"${k.title}" cancelled${regs.length ? `. ${regs.length} participant(s) emailed.` : "."}`;
}


