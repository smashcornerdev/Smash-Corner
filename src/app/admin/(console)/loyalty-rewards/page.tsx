import { Fragment } from "react";
import Link from "next/link";
import DataTable, { type Row } from "@/components/admin/DataTable";
import TabIntro from "@/components/admin/TabIntro";
import TabData from "@/components/admin/TabData";
import ModalButton from "@/components/admin/Modal";
import { SkelTable } from "@/components/admin/Skeleton";
import { ActBtn } from "@/components/admin/ReasonForm";
import { EditRewardButton, NewRewardButton } from "@/components/admin/RewardControls";
import { rewardAction } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db, must } from "@/lib/supabase";
import { getRewards, getRewardUses } from "@/lib/loyalty";
import { earnText, rewardText } from "@/lib/loyaltyText";
import { peso } from "@/lib/format";
import { fmtTs } from "@/lib/time";

/* Management → Loyalty Rewards (super-admins, spec §21.3): rewards customers with an account earn by completed court bookings.
   Create, edit, pause / resume, delete, and see each reward's uses. Text first, then the list (skeleton until then). */
export default function LoyaltyRewardsPage() {
  return (
    <>
      <TabIntro tab="loyalty-rewards" />
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
        <p className="muted" style={{ maxWidth: "70ch" }}>Rewards customers earn with <b>completed court bookings</b> (approved, and the time has passed) made while <b>signed in to an account</b>. Each reward gives <b>free court hours</b>, <b>% off</b>, a <b>fixed ₱ amount</b> off, or <b>free equipment rental</b> on one court booking checkout, once or again every N bookings. Customers pick an earned reward when they send a request; it is given back if the booking is rejected, unpaid or cancelled.</p>
        <NewRewardButton />
      </div>
      <TabData tab="loyalty-rewards" fallback={<SkelTable cols={6} rows={3} />}><RewardData /></TabData>
    </>
  );
}

async function RewardData() {
  await requireAdmin({ superOnly: true });
  const list = await getRewards();
  const uses = await getRewardUses({ rewardIds: list.map((r) => r.id) });
  const orderIds = [...new Set(uses.map((u) => u.order_id).filter(Boolean))] as string[];
  const userIds = [...new Set(uses.map((u) => u.user_id))];
  const [bks, custs] = await Promise.all([
    orderIds.length ? db().from("bookings").select("id, order_id, ref").in("order_id", orderIds) : Promise.resolve({ data: [], error: null }),
    userIds.length ? db().from("customers").select("user_id, name, email").in("user_id", userIds) : Promise.resolve({ data: [], error: null }),
  ]);
  const bookings = must(bks) as { id: string; order_id: string; ref: string }[];
  const customers = must(custs) as { user_id: string; name: string; email: string }[];

  const rows: Row[] = list.map((r) => {
    const mine = uses.filter((u) => u.reward_id === r.id);
    const live = mine.filter((u) => u.live);
    const given = live.reduce((a, u) => a + u.discount, 0);
    const st = r.active ? "active" : "paused";
    return {
      key: r.id,
      search: `${r.label} ${rewardText(r)} ${st}`,
      cells: [
        <b key="n">{r.label}</b>,
        <Fragment key="g">{rewardText(r)}</Fragment>,
        <small key="e">{earnText(r)[0].toUpperCase() + earnText(r).slice(1)}</small>,
        <ModalButton key="u" label={<span className="tabnum">{live.length}</span>} ariaLabel={`Uses of ${r.label}`} cls="btn-ghost btn-sm" eyebrow="Loyalty reward uses" title={r.label} wide intro outro>
          <p className="muted" style={{ fontSize: ".86rem", marginTop: 0 }}>{live.length} use{live.length === 1 ? "" : "s"} counted · {peso(given)} given off in total.</p>
          {mine.length ? (
            <div className="tbl-wrap"><table className="tbl">
              <thead><tr><th>When</th><th>Reference</th><th>Customer</th><th className="num">Discount</th><th>Counts?</th></tr></thead>
              <tbody>{mine.map((u) => {
                const c = customers.find((x) => x.user_id === u.user_id);
                const refs = bookings.filter((b) => b.order_id === u.order_id);
                return (
                  <tr key={u.id}>
                    <td><small>{fmtTs(u.created_at)}</small></td>
                    <td>{refs.length ? refs.map((b, i) => <Fragment key={b.id}>{i ? ", " : ""}<b><Link href={`/admin/bookings/view/${b.id}`}>{b.ref}</Link></b></Fragment>) : "—"}</td>
                    <td><small>{c ? <Link href={`/admin/customers/${encodeURIComponent(c.user_id)}`}>{c.name || c.email}</Link> : u.user_id}{c?.name ? <><br /><span className="muted">{c.email}</span></> : null}</small></td>
                    <td className="num tabnum">{peso(u.discount)}</td>
                    <td>{u.live ? "Yes" : <span className="muted">No (given back)</span>}</td>
                  </tr>
                );
              })}</tbody>
            </table></div>
          ) : <p className="muted">Not used yet.</p>}
        </ModalButton>,
        <span key="s" className={"pill " + (r.active ? "approved" : "expired")}>{st}</span>,
        <div className="acts" key="x">
          <EditRewardButton r={r} uses={live.length} />
          <ActBtn action={rewardAction} fields={{ id: r.id, op: "toggle" }} label={r.active ? "Pause" : "Resume"} cls="btn-ghost" />
          <ActBtn action={rewardAction} fields={{ id: r.id, op: "delete" }} label="Delete" cls="btn-ghost" confirm={`Delete ${r.label}? Customers can no longer earn or use it. Bookings that already used it keep their discount.`} />
        </div>,
      ],
    };
  });
  return <DataTable head={["Reward", "Gives", "Earned", "Uses", "Status", "Actions"]} rows={rows} empty="No loyalty rewards yet. Create one with + New reward." />;
}
