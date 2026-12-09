import Link from "next/link";
import DataTable, { type Row } from "@/components/admin/DataTable";
import TabIntro from "@/components/admin/TabIntro";
import TabData from "@/components/admin/TabData";
import { SkelTable } from "@/components/admin/Skeleton";
import { requireAdmin } from "@/lib/auth";
import { customerList } from "@/lib/flows/customers";
import { fmtDay, peso } from "@/lib/format";
import { fmtDate } from "@/lib/time";

/* Admin → Customer Accounts (super-admins, spec §21.1): every customer account (Clerk) with its totals. */
export default function CustomersPage() {
  return (
    <>
      <TabIntro tab="customers" notesOnly />
      <p className="muted" style={{ maxWidth: "70ch" }}>Every customer account (Clerk). A customer&apos;s numbers include bookings made while signed in and guest bookings made with the account&apos;s verified email. Guests who booked without an account aren&apos;t listed. Customers can&apos;t cancel or reschedule online; make those changes from the booking itself.</p>
      <TabData tab="customers" fallback={<SkelTable cols={7} rows={6} />}><CustomersData /></TabData>
    </>
  );
}

async function CustomersData() {
  await requireAdmin({ superOnly: true });
  const list = await customerList();
  const month = Date.now() - 30 * 86400e3;
  const rows: Row[] = list.map((c) => ({
    key: c.user_id, search: `${c.name} ${c.email} ${c.phone}`,
    cells: [
      <span key="n"><b>{c.name || "(no name yet)"}</b><br /><small className="muted">{c.email}</small></span>,
      <small key="p">{c.phone || "—"}</small>,
      <small key="s">{fmtDay(c.created_at)}</small>,
      <span key="b" className="tabnum">{c.bookings}{c.upcoming ? <><br /><small className="muted">{c.upcoming} upcoming</small></> : null}</span>,
      <span key="c" className="tabnum">{c.classes}</span>,
      <small key="l">{c.last ? fmtDate(c.last) : "—"}</small>,
      <span key="paid" className="tabnum">{peso(c.paid)}</span>,
      <Link key="v" href={`/admin/customers/${encodeURIComponent(c.user_id)}`} className="btn btn-ghost btn-sm">View</Link>,
    ],
  }));
  return (
    <>
      <div className="stats">
        <div className="stat"><small>Customer accounts</small><b>{list.length}</b></div>
        <div className="stat"><small>New in the last 30 days</small><b>{list.filter((c) => new Date(c.created_at).getTime() > month).length}</b></div>
      </div>
      <DataTable head={["Customer", "Mobile", "Member since", "Bookings", "Classes", "Last booking", "Paid (approved)", "Actions"]} num={[3, 4, 6]} rows={rows} empty="No customer accounts yet." />
    </>
  );
}
