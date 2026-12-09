import "server-only";
import { BRANCH_ID } from "../config";
import { db, must } from "../supabase";
import { getCourts } from "../catalog";
import { payUrl } from "../links";
import { todayKey } from "../time";
import type { Customer } from "../customer";
import type { Booking, ClassReg, WaitlistEntry } from "../types";

/* Customer account history (spec §21.1): everything booked while signed in (linked by Clerk user id), plus guest
   bookings made with the account's verified email. Used by My account and by Admin → Customer Accounts. */

export type AcctBooking = Booking & { court: string; payLink: string | null; payDue: string | null };
export type AcctReg = ClassReg & { title: string; date: string; start: number; end: number; court: string; payLink: string | null };
export type AcctWait = WaitlistEntry & { court: string };
export type History = { bookings: AcctBooking[]; regs: AcctReg[]; waits: AcctWait[] };

const same = (a: string | null | undefined, email: string) => (a ?? "").trim().toLowerCase() === email;
/** a Supabase query; rows are cast to the caller's type (embedded relations are typed as arrays but come back as objects) */
type Res = PromiseLike<{ data: unknown; error: { message: string; code?: string } | null }>;

/** every row of a query, 1000 at a time (PostgREST returns at most 1000 per request) */
async function all<T>(page: (from: number, to: number) => Res): Promise<T[]> {
  const out: T[] = [], size = 1000;
  for (let i = 0; ; i += size) {
    const rows = (must(await page(i, i + size - 1)) ?? []) as T[];
    out.push(...rows);
    if (rows.length < size) return out;
  }
}
/** `.in()` in chunks, so a long id list doesn't make the request URL too long */
async function inChunks<T>(ids: string[], run: (chunk: string[]) => Res): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; i < ids.length; i += 100) out.push(...((must(await run(ids.slice(i, i + 100))) ?? []) as T[]));
  return out;
}
/** rows linked to the account by user id, plus rows with the same email (ilike, then an exact check, since _ and % are wildcards) */
async function mine<T extends { id: string; email: string }>(c: Customer, byUser: () => Res, byEmail: () => Res): Promise<T[]> {
  const [u, e] = await Promise.all([byUser(), byEmail()]);
  const seen = new Map<string, T>();
  for (const r of [...((must(u) ?? []) as T[]), ...((must(e) ?? []) as T[]).filter((r) => same(r.email, c.email))]) seen.set(r.id, r);
  return [...seen.values()];
}

export async function customerHistory(c: Customer): Promise<History> {
  type O = { id: string; email: string; pay_due_at: string | null };
  type R = ClassReg & { classes: { title: string; date: string; start_hour: number; end_hour: number; court_id: string } | null };
  const regSel = "*, classes(title, date, start_hour, end_hour, court_id)";
  const [orders, regs, waits, courts] = await Promise.all([
    mine<O>(c, () => db().from("orders").select("id, email, pay_due_at").eq("branch_id", BRANCH_ID).eq("user_id", c.user_id),
      () => db().from("orders").select("id, email, pay_due_at").eq("branch_id", BRANCH_ID).ilike("email", c.email)),
    mine<R>(c, () => db().from("class_registrations").select(regSel).eq("user_id", c.user_id),
      () => db().from("class_registrations").select(regSel).ilike("email", c.email)),
    mine<WaitlistEntry>(c, () => db().from("waitlist").select("*").eq("branch_id", BRANCH_ID).eq("user_id", c.user_id),
      () => db().from("waitlist").select("*").eq("branch_id", BRANCH_ID).ilike("email", c.email)),
    getCourts(),
  ]);
  const court = (id: string) => courts.find((x) => x.id === id)?.name ?? id;
  const due = new Map(orders.map((o) => [o.id, o.pay_due_at]));
  const bookings = await inChunks<Booking>([...due.keys()], (ids) => db().from("bookings").select("*").in("order_id", ids));
  const t = todayKey();
  return {
    bookings: bookings.map((b) => {
      const d = due.get(b.order_id) ?? null;
      return { ...b, court: court(b.court_id), payDue: d, payLink: b.status === "awaiting" ? payUrl("court", b.order_id, d) : null };
    }),
    regs: regs.filter((r) => r.classes).map(({ classes: k, ...r }) => ({
      ...r, title: k!.title, date: k!.date, start: k!.start_hour, end: k!.end_hour, court: court(k!.court_id),
      payLink: r.status === "awaiting" ? payUrl("class", r.id, r.pay_due_at) : null,
    })),
    // waitlist: only spots still in play (applied, in line, or offered) for hours that haven't passed
    waits: waits.filter((w) => ["applied", "waiting", "notified"].includes(w.status) && w.date >= t).map((w) => ({ ...w, court: court(w.court_id) })),
  };
}

export async function getCustomerById(userId: string): Promise<Customer | null> {
  return (await db().from("customers").select("user_id, email, name, phone, created_at").eq("user_id", userId).maybeSingle()).data as Customer | null;
}

/* ---------- Admin → Customer Accounts (super-admins) ---------- */
export type CustomerRow = Customer & { bookings: number; upcoming: number; last: string | null; paid: number; classes: number };

/** every account with its totals, newest first. Bookings are matched like My account: user id first, else verified email. */
export async function customerList(): Promise<CustomerRow[]> {
  type B = { id: string; date: string; status: string; total: number; email: string; orders: { user_id: string | null } | null };
  type R = { id: string; status: string; total: number; email: string; user_id: string | null };
  const [custs, bookings, regs] = await Promise.all([
    all<Customer>((a, z) => db().from("customers").select("user_id, email, name, phone, created_at").order("user_id").range(a, z)),
    all<B>((a, z) => db().from("bookings").select("id, date, status, total, email, orders(user_id)").eq("branch_id", BRANCH_ID).order("id").range(a, z)),
    all<R>((a, z) => db().from("class_registrations").select("id, status, total, email, user_id").order("id").range(a, z)),
  ]);
  const byId = new Map(custs.map((c) => [c.user_id, c]));
  const byEmail = new Map(custs.map((c) => [c.email, c]));
  const owner = (uid: string | null | undefined, email: string) => (uid ? byId.get(uid) : undefined) ?? byEmail.get((email ?? "").trim().toLowerCase());
  const rows = new Map<string, CustomerRow>(custs.map((c) => [c.user_id, { ...c, bookings: 0, upcoming: 0, last: null, paid: 0, classes: 0 }]));
  const t = todayKey();
  for (const b of bookings) {
    const c = owner(b.orders?.user_id, b.email);
    if (!c) continue;
    const r = rows.get(c.user_id)!;
    r.bookings++;
    if (["pending", "awaiting", "verify", "approved"].includes(b.status) && b.date >= t) r.upcoming++;
    if (!r.last || b.date > r.last) r.last = b.date;
    if (b.status === "approved") r.paid += b.total;
  }
  for (const x of regs) {
    const c = owner(x.user_id, x.email);
    if (!c) continue;
    const r = rows.get(c.user_id)!;
    r.classes++;
    if (x.status === "approved") r.paid += x.total;
  }
  return [...rows.values()].sort((a, b) => b.created_at.localeCompare(a.created_at));
}
