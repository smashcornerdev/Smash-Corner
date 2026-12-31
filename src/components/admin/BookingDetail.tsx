import "server-only";
import EditBooking from "@/components/admin/EditBooking";
import Receipt from "@/components/admin/Receipt";
import ReasonForm, { ActBtn } from "@/components/admin/ReasonForm";
import { approveBookingAction, cancelBookingAction, rejectBookingAction } from "@/app/actions/admin";
import type { BookingRow } from "@/lib/adminData";
import type { Booking } from "@/lib/types";
import { Pill } from "@/components/ui";
import type { BookingCard } from "@/components/admin/BookingCards";
import { getCourts, getAllEquipment } from "@/lib/catalog";
import { orderBookings } from "@/lib/flows/bookings";
import { peso } from "@/lib/format";
import { equipmentText } from "@/lib/pricing";
import { fmtDate, fmtDateLong, fmtRange, fmtTs, hourTs, todayKey } from "@/lib/time";

const REQ_CHIPS = ["That time is no longer available.", "Too many players for this court.", "Please contact us to arrange this booking."];
const PAY_CHIPS = ["Proof of payment is unclear.", "Amount paid does not match the total.", "Payment was not received."];

/** Booking / order detail body (spec §7): details, proof of payment, and the actions for its stage. Used by the booking page
 *  (/admin/bookings/view/[id], boxed panels) and by the Dashboard's "View" card (v5.70, `card`: plain sections inside the card).
 *  `back` is where the actions return to (with their message banner). */
/** `known`: the order's bookings when the caller already has them (the Dashboard's grouped lists), so they aren't fetched again */
export async function bookingDetailData(b: BookingRow, known?: Booking[]) {
  const open = ["pending", "awaiting", "verify"].includes(b.status);
  return { open, l: !open ? [b] : known ?? await orderBookings(b.order_id, b.status) };
}

/** The cards behind the View buttons of a list (Dashboard, Court Bookings tabs; spec §7 v5.74/v5.76), by booking id, rendered with
 *  the page so View opens instantly. `known`: the order's bookings when the list already grouped them. `back`: where actions return. */
export async function bookingCards(entries: { b: BookingRow; known?: Booking[] }[], back: string): Promise<Record<string, BookingCard>> {
  return Object.fromEntries(await Promise.all(entries.map(async ({ b, known }) => {
    const { l } = await bookingDetailData(b, known);
    return [b.id, {
      eyebrow: l.length > 1 ? `Order · ${l.length} bookings` : "Booking",
      title: <>{l.map((x) => x.ref).join(", ")} <Pill s={b.status} /></>,
      body: <BookingDetail b={b} known={l} back={back} card />,
    }] as const;
  })));
}

export default async function BookingDetail({ b, back, card, head, known }: { b: BookingRow; back: string; card?: boolean; head?: React.ReactNode; known?: Booking[] }) {
  const [courts, items, { open, l }] = await Promise.all([getCourts(), getAllEquipment(), bookingDetailData(b, known)]);
  const o = b.orders;
  const total = l.reduce((a, x) => a + x.total, 0);
  const cname = (cid: string) => courts.find((c) => c.id === cid)?.name ?? cid;
  const hrsToStart = (hourTs(b.date, b.hours[0]) - Date.now()) / 3600e3;
  const suggest = hrsToStart >= 48 ? 100 : hrsToStart >= 24 ? 50 : 0;
  const box = card ? "stack bd-sec" : "panel";

  return (
    <>
      <div className={box}>
        {head}
        <div className="g2" style={{ alignItems: "start" }}>
          <dl className="detail">
            <dt>Customer</dt><dd>{b.name}</dd><dt>Number</dt><dd>{b.phone}</dd><dt>Email</dt><dd>{b.email}</dd>
            {l.length === 1 ? (
              <><dt>Court</dt><dd>{cname(b.court_id)}</dd><dt>Date</dt><dd>{fmtDateLong(b.date)}</dd><dt>Time</dt><dd>{fmtRange(b.hours)}</dd>
                <dt>Players</dt><dd>{b.players}</dd>{b.entry_fee ? <><dt>Entry fee</dt><dd>{peso(b.entry_fee)}</dd></> : null}<dt>Equipment</dt><dd>{equipmentText(b.equipment, items)}</dd></>
            ) : null}
            {o.promo_code ? <><dt>Promo code</dt><dd><b className="promo-code">{o.promo_code}</b> · −{peso(l.reduce((a, x) => a + (x.discount ?? 0), 0))}</dd></> : null}
            {o.reward_id ? <><dt>Loyalty reward</dt><dd>{o.reward_label} · −{peso(l.reduce((a, x) => a + (x.reward_discount ?? 0), 0))}</dd></> : null}
            <dt>{l.length > 1 ? "Order total" : "Total"}</dt><dd className="lime"><b>{peso(total)}</b></dd>
            <dt>Payment</dt><dd>{o.method_name ? `${o.method_name} · ${o.pay_ref}` : o.free ? "No payment needed" : "Not paid yet"}</dd>
            <dt>Requested</dt><dd>{fmtTs(b.created_at)}</dd>
            {o.approved_at ? <><dt>Approved</dt><dd>{fmtTs(o.approved_at)}</dd></> : null}
            {b.status === "awaiting" && o.pay_due_at ? <><dt>Pay by</dt><dd>{fmtTs(o.pay_due_at)}</dd></> : null}
            {o.paid_at ? <><dt>Paid</dt><dd>{fmtTs(o.paid_at)}</dd></> : null}
            {b.reason ? <><dt>Reason</dt><dd>{b.reason}</dd></> : null}
            {b.refund_pct != null ? <><dt>Refund</dt><dd>{b.refund_pct}%</dd></> : null}
          </dl>
          <div className="stack" style={{ gap: 8 }}><h4>Proof of payment</h4><Receipt path={o.proof_path} status={b.status} free={o.free} dueAt={o.pay_due_at} paidAt={o.paid_at} lazyOrder={card ? b.order_id : undefined} /></div>
        </div>
        {l.length > 1 ? (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Ref</th><th>Court</th><th>Date &amp; time</th><th className="num">Players</th><th>Equipment</th><th className="num">Total</th></tr></thead>
              <tbody>{l.map((x) => <tr key={x.id}><td><b>{x.ref}</b></td><td>{cname(x.court_id)}</td><td>{fmtDate(x.date)}<br /><small className="muted">{fmtRange(x.hours)}</small></td><td className="num">{x.players}</td><td><small>{equipmentText(x.equipment, items)}</small></td><td className="num">{peso(x.total)}</td></tr>)}</tbody>
            </table>
          </div>
        ) : null}
        {open ? <p className="muted" style={{ fontSize: ".84rem" }}>One payment covers every booking in this order, so they&apos;re approved, paid and confirmed together. After they&apos;re confirmed, each booking can be edited or cancelled on its own.</p> : null}
        {b.status === "pending" || b.status === "verify" ? (
          <div className="row"><ActBtn action={approveBookingAction} fields={{ id: b.id, back }} label={b.status === "verify" ? "Confirm payment" : "Approve request"} small={false} trace /></div>
        ) : null}
      </div>

      {b.status === "pending" || b.status === "verify" ? (
        <div className={box} id="reject">
          <h3>Reject {l.length > 1 ? `order · ${l.length} bookings` : b.ref}</h3>
          <ReasonForm action={rejectBookingAction} id={b.id} back={back} label="Reject" trace chips={b.status === "verify" ? PAY_CHIPS : REQ_CHIPS}
            note={`${l.length > 1 ? `All ${l.length} bookings are` : "The booking is"} rejected${b.status === "verify" ? " and refunded in full" : " (nothing was paid yet)"}, and the time opens up again. The waitlist is notified and the customer gets one email.`} />
        </div>
      ) : null}

      {b.status === "approved" ? (
        <>
          <div className={box} id="edit">
            <h3>Edit / Reschedule</h3>
            {b.date >= todayKey() ? <EditBooking b={b} courts={courts} items={items.filter((i) => !i.deleted)} today={todayKey()} /> : <p className="muted">This booking has already been played.</p>}
          </div>
          <div className={box} id="cancel">
            <h3>Cancel booking</h3>
            <ReasonForm action={cancelBookingAction} id={b.id} back={back} label="Cancel booking" required chips={["Customer request.", "Court maintenance.", "Weather."]}
              note="The slot is released and the waitlist is notified. The customer is emailed the reason and refund.">
              <div className="form-grid">
                <label className="f"><span>Cancelled by</span><select className="inp" name="by"><option value="customer">Customer request</option><option value="venue">Smash Corner (100% refund)</option></select></label>
                <label className="f"><span>Refund (policy suggests {suggest}%)</span>
                  <select className="inp" name="refund" defaultValue={String(suggest)}>
                    <option value="100">100% · {peso(b.total)}</option><option value="50">50% · {peso(Math.round(b.total / 2))}</option><option value="0">No refund</option>
                  </select>
                </label>
              </div>
            </ReasonForm>
          </div>
        </>
      ) : null}
    </>
  );
}
