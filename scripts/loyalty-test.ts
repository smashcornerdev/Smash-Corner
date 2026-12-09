/* Loyalty rewards check against the real Supabase project (spec §21.3).
   npm run test:loyalty  — creates test rows (e2e.loyalty@example.com, rewards named "E2E …") and deletes them at the end.
   Emails only print to the console and nothing is written to Google Sheets. */
import { db } from "@/lib/supabase";
import { addDaysKey, todayKey } from "@/lib/time";
import { dayStates } from "@/lib/availability";
import { addToCart, approve, cancel, checkCartReward, edit, orderBookings, reject, submitPayment, submitRequest } from "@/lib/flows/bookings";
import { customerLoyalty, RewardError } from "@/lib/loyalty";
import type { Admin } from "@/lib/types";

const admin: Admin = { email: "admin1@smashcorner-qc.com", name: "Admin One (loyalty e2e)", role: "super_admin" };
const EMAIL = "e2e.loyalty@example.com", USER = "e2e_loyalty_user", PROMO = "E2ELOYAL";
let fails = 0;
const ok = (c: unknown, m: string) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const receipt = () => new File([new Uint8Array([0x25, 0x50, 0x44, 0x46])], "receipt.pdf", { type: "application/pdf" });
const NONE = ["00000000-0000-0000-0000-000000000000"];

async function cleanup() {
  const rewards = ((await db().from("loyalty_rewards").select("id").like("label", "E2E %")).data ?? []).map((r) => r.id);
  const orders = ((await db().from("orders").select("id, proof_path").eq("email", EMAIL)).data ?? []);
  const oids = orders.map((o) => o.id);
  const bookings = ((await db().from("bookings").select("id, ref").in("order_id", oids.length ? oids : NONE)).data ?? []);
  const proofs = orders.map((o) => o.proof_path).filter(Boolean) as string[];
  if (proofs.length) await db().storage.from("receipts").remove(proofs);
  await db().from("reward_redemptions").delete().eq("user_id", USER);
  const promo = ((await db().from("promo_codes").select("id").eq("code", PROMO)).data ?? []).map((p) => p.id);
  if (promo.length) await db().from("promo_redemptions").delete().in("promo_id", promo);
  await db().from("holds").delete().like("session_id", "e2el-%");
  if (bookings.length) await db().from("bookings").delete().in("id", bookings.map((b) => b.id));
  if (oids.length) await db().from("orders").delete().in("id", oids);
  if (rewards.length) await db().from("loyalty_rewards").delete().in("id", rewards);
  if (promo.length) await db().from("promo_codes").delete().in("id", promo);
  await db().from("customers").delete().eq("user_id", USER);
  await db().from("activity_log").delete().in("ref", bookings.map((b) => b.ref).concat(["-"]));
  await db().from("activity_log").delete().eq("admin_name", admin.name);
}

/** a finished (or not) booking straight in the database: one hour on p1 at 08:00 */
async function pastBooking(date: string, status: string, userId: string | null) {
  const o = (await db().from("orders").insert({ name: "E2E Loyal", email: EMAIL, phone: "0917 123 4567", free: false, user_id: userId }).select("id").single()).data!;
  const r = await db().from("bookings").insert({ order_id: o.id, court_id: "p1", date, hours: [8], players: 2, equipment: {}, court_fee: 800, equipment_fee: 0, total: 800, name: "E2E Loyal", email: EMAIL, phone: "0917 123 4567", status });
  if (r.error) throw r.error;
}

const mine = async () => {
  const l = await customerLoyalty(USER);
  const by = (label: string) => l.rewards.find((r) => r.label === label);
  return { l, by };
};

async function cart(session: string, date: string, hours: number[], equipment: Record<string, number>) {
  await addToCart(session, { courtId: "p1", date, hours, players: 2, equipment, name: "E2E Loyal", email: EMAIL, phone: "0917 123 4567" });
}

// no real emails and no Google Sheets rows from a test run (both are read when used, not at import)
process.env.EMAIL_DRY_RUN = "true";
delete process.env.SHEETS_SECRET;

async function main() {
  await cleanup();
  must(await db().from("customers").insert({ user_id: USER, email: EMAIL, name: "E2E Loyal", phone: "09171234567" }));

  const R = (label: string, row: object) => db().from("loyalty_rewards").insert({ label, created_by: "e2e", ...row }).select("id").single();
  const hoursR = (await R("E2E Free hour", { bookings_needed: 2, kind: "hours", value: 1, repeats: false })).data!.id as string;
  await R("E2E Half off", { bookings_needed: 1, kind: "percent", value: 50, max_discount: 300, repeats: true });
  await R("E2E Free gear", { bookings_needed: 1, kind: "equipment", value: null, repeats: true });
  await R("E2E Paused", { bookings_needed: 1, kind: "amount", value: 100, active: false });
  const bad = await R("E2E Bad", { bookings_needed: 1, kind: "equipment", value: 5 });
  ok(bad.error, "database refuses a free-equipment reward with a value");

  // --- 1. what counts as a completed booking
  const y = addDaysKey(todayKey(), -1), ago = addDaysKey(todayKey(), -20);
  await pastBooking(ago, "approved", null);           // guest booking, same email: doesn't count
  await pastBooking(ago, "pending", USER);            // not approved
  await pastBooking(ago, "rejected", USER);
  await pastBooking(ago, "cancelled", USER);
  await pastBooking(addDaysKey(todayKey(), 3), "approved", USER); // not played yet
  let { l, by } = await mine();
  ok(l.completed === 0, `nothing counts yet (guest, pending, rejected, cancelled, future): completed = ${l.completed}`);
  ok(!by("E2E Paused"), "paused rewards are not shown to customers");
  ok(by("E2E Free hour")?.toNext === 2 && by("E2E Free hour")?.available === 0, "progress: 2 more to the free hour");

  await pastBooking(ago, "approved", USER);
  await pastBooking(y, "approved", USER);
  ({ l, by } = await mine());
  ok(l.completed === 2, `two approved, played, signed-in bookings count: completed = ${l.completed}`);
  ok(by("E2E Free hour")?.available === 1 && by("E2E Free hour")?.toNext === null, "one-time free hour earned (1 available)");
  ok(by("E2E Half off")?.available === 2, `repeating 50% off earned twice (every 1 booking): ${by("E2E Half off")?.available}`);

  // --- 2. checkout checks
  const date = addDaysKey(todayKey(), 2);
  const open = Object.entries(await dayStates("p1", date, null)).filter(([, s]) => s === "open").map(([h]) => Number(h));
  const pair = open.find((h) => open.includes(h + 1));
  const single = open.filter((h) => h !== pair && h !== pair! + 1)[0];
  ok(pair != null && single != null, `found open hours on Pickleball Court 1, ${date}: ${pair},${pair! + 1} and ${single}`);

  const s1 = "e2el-" + Date.now();
  await cart(s1, date, [pair!, pair! + 1], { paddle: 2 });
  const hold = (await db().from("holds").select("*").eq("session_id", s1).single()).data!;
  console.log(`  cart: court ₱${hold.court_fee} + equipment ₱${hold.equipment_fee} = ₱${hold.total}`);
  const guest = await checkCartReward(s1, hoursR, "", null);
  ok(!guest.check.ok && guest.check.error.includes("Sign in"), "guests can't use rewards");
  const h = await checkCartReward(s1, hoursR, "", USER);
  ok(h.check.ok && h.check.discount === hold.court_fee / 2, `free hour takes off one hour of court fee: ₱${h.check.ok ? h.check.discount : "-"}`);
  const gear = (await mine()).by("E2E Free gear")!.id;
  const g = await checkCartReward(s1, gear, "", USER);
  ok(g.check.ok && g.check.discount === hold.equipment_fee, `free equipment takes off the equipment: ₱${g.check.ok ? g.check.discount : "-"}`);
  const paused = (await db().from("loyalty_rewards").select("id").eq("label", "E2E Paused").single()).data!.id;
  const p = await checkCartReward(s1, paused, "", USER);
  ok(!p.check.ok, "a paused reward can't be used");

  // with a promo code: 10% off first, then the reward on what is left
  must(await db().from("promo_codes").insert({ code: PROMO, label: "E2E", kind: "percent", value: 10, created_by: "e2e" }));
  const half = (await mine()).by("E2E Half off")!.id;
  const hp = await checkCartReward(s1, half, PROMO, USER);
  const afterPromo = hold.total - Math.floor(hold.total * 0.1);
  ok(hp.check.ok && hp.check.discount === Math.min(300, Math.floor(afterPromo * 0.5)), `50% (max ₱300) after the 10% promo: ₱${hp.check.ok ? hp.check.discount : "-"}`);

  // --- 3. send the request with the free hour + promo code
  const { orderId } = await submitRequest(s1, USER, PROMO, hoursR);
  const order = (await db().from("orders").select("*").eq("id", orderId).single()).data!;
  const bks = await orderBookings(orderId);
  const b = bks[0];
  ok(order.reward_id === hoursR && order.reward_discount === hold.court_fee / 2 && order.promo_code === PROMO, `order records the reward (−₱${order.reward_discount}) and the promo (−₱${order.discount})`);
  ok(b.total === hold.total - (b.discount ?? 0) - (b.reward_discount ?? 0) && b.reward_discount === hold.court_fee / 2, `booking total ₱${hold.total} − promo ₱${b.discount} − reward ₱${b.reward_discount} = ₱${b.total}`);
  ok((await mine()).by("E2E Free hour")?.available === 0, "the free hour is now used (0 available)");
  const s2 = "e2el2-" + Date.now();
  await cart(s2, date, [single!], {});
  let again: unknown = null;
  try { await submitRequest(s2, USER, "", hoursR); } catch (e) { again = e; }
  ok(again instanceof RewardError, `using it a second time is refused: "${(again as Error)?.message}"`);
  ok((await db().from("holds").select("id").eq("session_id", s2)).data!.length === 1, "…and nothing was sent (the cart is still there)");

  // two checkouts at the same moment can't both take the last use
  await db().from("bookings").update({ status: "rejected" }).eq("order_id", orderId); // give it back for this check
  const race = await Promise.all([1, 2].map(() => db().rpc("redeem_reward", { p_reward: hoursR, p_user: USER, p_discount: 1 })));
  ok(race.filter((r) => !r.error).length === 1, `race: ${race.filter((r) => !r.error).length} of 2 simultaneous uses went through`);
  await db().from("reward_redemptions").delete().is("order_id", null).eq("user_id", USER);
  await db().from("bookings").update({ status: "pending" }).eq("order_id", orderId);
  ok((await mine()).by("E2E Free hour")?.available === 0, "back to pending: the free hour counts as used again");

  // --- 4. rejected → given back
  console.log("  " + await reject(admin, b.id, "E2E test"));
  ok((await mine()).by("E2E Free hour")?.available === 1, "request rejected: the free hour is given back");

  // --- 5. approved → paid → confirmed → edited → cancelled → given back
  const { orderId: o2 } = await submitRequest(s2, USER, "", half);
  const b2 = (await orderBookings(o2))[0];
  ok((b2.reward_discount ?? 0) > 0 && (await mine()).by("E2E Half off")?.available === 1, `50% off used on ${b2.ref} (−₱${b2.reward_discount}); 1 left`);
  await approve(admin, b2.id);
  await submitPayment(o2, (await db().from("payment_methods").select("id").eq("active", true).limit(1).single()).data!.id, "1234 5678", receipt());
  await approve(admin, b2.id);
  ok((await db().from("bookings").select("status").eq("id", b2.id).single()).data!.status === "approved", "paid and confirmed");
  await edit(admin, b2.id, { courtId: "p1", date: b2.date, hours: b2.hours, players: 3, equipment: { paddle: 1 } });
  const e2 = (await db().from("bookings").select("*").eq("id", b2.id).single()).data!;
  ok(e2.reward_discount === b2.reward_discount && e2.total === e2.court_fee + e2.equipment_fee - e2.discount - e2.reward_discount, `edit keeps the reward discount (₱${e2.reward_discount}), total ₱${e2.total}`);
  ok((await mine()).by("E2E Half off")?.available === 1, "still used while confirmed");
  console.log("  " + await cancel(admin, b2.id, "E2E test", 100));
  ok((await mine()).by("E2E Half off")?.available === 2, "booking cancelled: the 50% off is given back");

  // --- 6. unpaid → given back
  const s3 = "e2el3-" + Date.now();
  await cart(s3, date, [single!], {});
  const { orderId: o3 } = await submitRequest(s3, USER, "", half);
  ok((await mine()).by("E2E Half off")?.available === 1, "used again on a new request");
  await db().from("bookings").update({ status: "unpaid" }).eq("order_id", o3);
  ok((await mine()).by("E2E Half off")?.available === 2, "request went unpaid: given back");

  // --- 7. no equipment in the cart → free equipment refused
  const s4 = "e2el4-" + Date.now();
  const free4 = Object.entries(await dayStates("p1", date, null)).filter(([, s]) => s === "open").map(([hh]) => Number(hh))[0];
  await cart(s4, date, [free4], {});
  const ng = await checkCartReward(s4, gear, "", USER);
  ok(!ng.check.ok && ng.check.error.includes("no equipment"), `free equipment with no rental: "${ng.check.ok ? "" : ng.check.error}"`);
}

function must<T>(r: { data: T; error: unknown }) { if (r.error) throw r.error; return r.data; }

main()
  .catch((e) => { console.error(e); fails++; })
  .finally(async () => {
    await cleanup();
    console.log(fails ? `\n${fails} check(s) FAILED` : "\nAll loyalty checks passed. Test data removed.");
    process.exit(fails ? 1 : 0);
  });
