import Link from "next/link";
import { notFound } from "next/navigation";
import HistoryTables from "@/components/account/History";
import { Arrow } from "@/components/art";
import { requireAdmin } from "@/lib/auth";
import { customerHistory, getCustomerById } from "@/lib/flows/customers";
import { fmtDay, peso } from "@/lib/format";

/* Admin → Customer Accounts → View (super-admins, spec §21.1): the customer's details and full history.
   References open the booking / registration pages, where admins make any changes. */
export default async function CustomerView({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin({ superOnly: true });
  const c = await getCustomerById(decodeURIComponent((await params).id));
  if (!c) notFound();
  const h = await customerHistory(c);
  const paid = h.bookings.filter((b) => b.status === "approved").reduce((a, b) => a + b.total, 0) + h.regs.filter((r) => r.status === "approved").reduce((a, r) => a + r.total, 0);
  return (
    <>
      <Link href="/admin/customers" style={{ fontSize: ".88rem" }}><Arrow dir="l" /> Back to the list</Link>
      <div className="modal-head">
        <div>
          <p className="eyebrow">Customer account</p>
          <h2 style={{ fontSize: "1.3rem", marginTop: 6 }}>{c.name || c.email}</h2>
          <p className="muted" style={{ fontSize: ".88rem", marginTop: 4 }}>Member since {fmtDay(c.created_at)}</p>
        </div>
      </div>
      <dl className="detail">
        <dt>Email</dt><dd>{c.email}</dd>
        <dt>Mobile</dt><dd>{c.phone || "—"}</dd>
        <dt>Paid (approved)</dt><dd className="lime"><b>{peso(paid)}</b></dd>
      </dl>
      <HistoryTables h={h} admin />
    </>
  );
}
