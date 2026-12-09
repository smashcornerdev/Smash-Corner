import Link from "next/link";
import { Pill } from "@/components/ui";
import { peso } from "@/lib/format";
import { fmtDate, fmtH, fmtRange, fmtTs, todayKey } from "@/lib/time";
import { isActive } from "@/lib/types";
import type { AcctBooking, AcctReg, History } from "@/lib/flows/customers";

/* A customer's bookings, class registrations and waitlist spots (spec §21.1).
   `admin`: Admin → Customer Accounts view (references open the admin booking pages, no Pay now buttons). */
const H2 = ({ t, n }: { t: string; n?: number }) => <h2 style={{ fontSize: "1.25rem" }}>{t}{n != null ? <> <span className="muted tabnum" style={{ fontSize: ".9rem" }}>({n})</span></> : null}</h2>;

function Table({ head, num = [], rows, empty }: { head: string[]; num?: number[]; rows: React.ReactNode[]; empty: string }) {
  if (!rows.length) return <div className="empty"><p>{empty}</p></div>;
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead><tr>{head.map((h, i) => <th key={h} className={num.includes(i) ? "num" : undefined}>{h}</th>)}</tr></thead>
        <tbody>{rows}</tbody>
      </table>
    </div>
  );
}

const WAIT_LABEL: Record<string, string> = { applied: "applied", waiting: "in line", notified: "offered (claim link sent)" };
const key = (b: { date: string; hours: number[] }) => b.date + String(Math.min(...b.hours)).padStart(2, "0");

export function splitBookings(list: AcctBooking[]) {
  const t = todayKey();
  const up = list.filter((b) => isActive(b.status) && b.date >= t).sort((a, b) => key(a).localeCompare(key(b)));
  const past = list.filter((b) => !up.includes(b)).sort((a, b) => key(b).localeCompare(key(a)));
  return { up, past };
}

function PayNow({ link, due }: { link: string | null; due: string | null }) {
  if (!link) return null;
  return <><br /><small className="muted">Pay by {due ? fmtTs(due) : "the deadline in your email"}</small><br /><a className="btn btn-lime btn-sm" style={{ marginTop: 6 }} href={link}>Pay now</a></>;
}

function BookingRows({ list, admin }: { list: AcctBooking[]; admin?: boolean }) {
  return list.map((b) => (
    <tr key={b.id}>
      <td><b>{admin ? <Link href={`/admin/bookings/view/${b.id}`}>{b.ref}</Link> : b.ref}</b></td>
      <td>{b.court}</td>
      <td>{fmtDate(b.date)}<br /><small className="muted">{fmtRange(b.hours)}</small></td>
      <td className="num tabnum">{peso(b.total)}</td>
      <td><Pill s={b.status} />{b.reason && b.status !== "approved" ? <><br /><small className="muted">{b.reason}</small></> : null}{admin ? null : <PayNow link={b.payLink} due={b.payDue} />}</td>
    </tr>
  ));
}

function RegRows({ list, admin }: { list: AcctReg[]; admin?: boolean }) {
  return [...list].sort((a, b) => (b.date + String(b.start).padStart(2, "0")).localeCompare(a.date + String(a.start).padStart(2, "0"))).map((r) => (
    <tr key={r.id}>
      <td><b>{admin ? <Link href={`/admin/classes/reg/${r.id}`}>{r.ref}</Link> : r.ref}</b></td>
      <td>{r.title}{r.name ? <><br /><small className="muted">{r.name}</small></> : null}</td>
      <td>{fmtDate(r.date)}<br /><small className="muted">{fmtH(r.start)} – {fmtH(r.end)}</small></td>
      <td className="num tabnum">{peso(r.total)}</td>
      <td><Pill s={r.status} />{admin ? null : <PayNow link={r.payLink} due={r.pay_due_at} />}</td>
    </tr>
  ));
}

export default function HistoryTables({ h, admin }: { h: History; admin?: boolean }) {
  const { up, past } = splitBookings(h.bookings);
  const bHead = ["Ref", "Court", "Date & time", "Total", "Status"];
  const waits = [...h.waits].sort((a, b) => (a.date + String(a.hour).padStart(2, "0")).localeCompare(b.date + String(b.hour).padStart(2, "0")));
  return (
    <>
      <div className="stack">
        <H2 t="Upcoming bookings" n={up.length} />
        <Table head={bHead} num={[3]} rows={BookingRows({ list: up, admin })} empty="No upcoming bookings." />
        {admin ? null : <div className="row"><Link href="/book" className="btn btn-lime btn-sm">Book a court</Link></div>}
      </div>
      <div className="stack">
        <H2 t="Class & event registrations" n={h.regs.length} />
        <Table head={["Ref", "Class", "Date & time", "Total", "Status"]} num={[3]} rows={RegRows({ list: h.regs, admin })} empty="No class registrations yet." />
      </div>
      <div className="stack">
        <H2 t="Waitlist" n={waits.length} />
        <Table head={["Court", "Date & time", "Status"]} empty={admin ? "Not on any waitlist." : "You are not on any waitlist."} rows={waits.map((w) => (
          <tr key={w.id}><td>{w.court}</td><td>{fmtDate(w.date)}<br /><small className="muted">{fmtRange([w.hour])}</small></td><td><Pill s={w.status} label={WAIT_LABEL[w.status]} /></td></tr>
        ))} />
      </div>
      <div className="stack">
        <H2 t="Past & cancelled bookings" n={past.length} />
        <Table head={bHead} num={[3]} rows={BookingRows({ list: past, admin })} empty="No past bookings yet." />
      </div>
    </>
  );
}
