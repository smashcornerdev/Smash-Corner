import { Fragment } from "react";
import DataTable, { type Row } from "@/components/admin/DataTable";
import TabIntro from "@/components/admin/TabIntro";
import TabData from "@/components/admin/TabData";
import ModalButton from "@/components/admin/Modal";
import { SkelTable } from "@/components/admin/Skeleton";
import { ActBtn } from "@/components/admin/ReasonForm";
import { EditPromoButton, NewPromoButton } from "@/components/admin/PromoControls";
import { promoAction } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db, must } from "@/lib/supabase";
import { getPromos, getUses, promoState } from "@/lib/promo";
import { daysText, discountText, PROMO_FOR, PROMO_WHO } from "@/lib/promoText";
import { peso } from "@/lib/format";
import { fmtDate, fmtTs, todayKey } from "@/lib/time";

/* Management → Promo Codes (super-admins, spec §21.4): discount codes customers enter at checkout. Create, edit, pause / resume,
   delete, and see each code's uses. Text first, then the list (skeleton until then). */
export default function PromoCodesPage() {
  return (
    <>
      <TabIntro tab="promo-codes" />
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
        <p className="muted" style={{ maxWidth: "70ch" }}>Discount codes customers type at checkout, for court bookings and/or classes &amp; events. Each code sets its discount (<b>% off</b> with an optional maximum, or a <b>fixed ₱ amount</b>), who can use it, which <b>days</b> it works on, the dates it is valid, and how many times it can be used. A use counts when the request is sent and is given back if the request is rejected or goes unpaid.</p>
        <NewPromoButton today={todayKey()} />
      </div>
      <TabData tab="promo-codes" fallback={<SkelTable cols={8} rows={3} />}><PromoData /></TabData>
    </>
  );
}

const PILL: Record<string, string> = { active: "approved", scheduled: "waiting", "used up": "full", paused: "expired", expired: "closed" };

async function PromoData() {
  await requireAdmin({ superOnly: true });
  const list = await getPromos();
  const uses = await getUses(list.map((p) => p.id));
  // the references each use paid for
  const orderIds = [...new Set(uses.map((u) => u.order_id).filter(Boolean))] as string[];
  const regIds = [...new Set(uses.map((u) => u.reg_id).filter(Boolean))] as string[];
  const [bks, regs] = await Promise.all([
    orderIds.length ? db().from("bookings").select("order_id, ref").in("order_id", orderIds) : Promise.resolve({ data: [], error: null }),
    regIds.length ? db().from("class_registrations").select("id, ref").in("id", regIds) : Promise.resolve({ data: [], error: null }),
  ]);
  const bookingRefs = must(bks) as { order_id: string; ref: string }[];
  const regRefs = must(regs) as { id: string; ref: string }[];
  const refsOf = (u: (typeof uses)[number]) => u.order_id ? bookingRefs.filter((b) => b.order_id === u.order_id).map((b) => b.ref).join(", ") : regRefs.find((r) => r.id === u.reg_id)?.ref ?? "—";
  const today = todayKey();

  const rows: Row[] = list.map((p) => {
    const mine = uses.filter((u) => u.promo_id === p.id);
    const live = mine.filter((u) => u.live);
    const st = promoState(p, live.length);
    const saved = live.reduce((a, u) => a + u.discount, 0);
    return {
      key: p.id,
      search: `${p.code} ${p.label} ${st}`,
      cells: [
        <Fragment key="c"><b className="promo-code">{p.code}</b>{p.label ? <><br /><small className="muted">{p.label}</small></> : null}</Fragment>,
        <Fragment key="d">{discountText(p)}{p.min_spend ? <><br /><small className="muted">min. spend {peso(p.min_spend)}</small></> : null}</Fragment>,
        <small key="f">{PROMO_FOR[p.applies_to]}<br /><span className="muted">{PROMO_WHO[p.audience]}</span></small>,
        <small key="w">{daysText(p.days)}</small>,
        <small key="v">{fmtDate(p.starts_on)} –<br />{p.ends_on ? fmtDate(p.ends_on) : "no end date"}</small>,
        <Fragment key="u">
          <ModalButton label={<span className="tabnum">{live.length} / {p.max_uses ?? "∞"}</span>} ariaLabel={`Uses of ${p.code}`} cls="btn-ghost btn-sm" eyebrow="Promo code uses" title={p.code} wide intro outro>
            <p className="muted" style={{ fontSize: ".86rem", marginTop: 0 }}>{live.length} use{live.length === 1 ? "" : "s"} counted · {peso(saved)} given off in total · {p.per_customer}× per customer.</p>
            {mine.length ? (
              <div className="tbl-wrap"><table className="tbl">
                <thead><tr><th>When</th><th>Reference</th><th>Customer</th><th className="num">Discount</th><th>Counts?</th></tr></thead>
                <tbody>{mine.map((u) => <tr key={u.id}><td><small>{fmtTs(u.created_at)}</small></td><td><b>{refsOf(u)}</b></td><td><small>{u.email}{u.user_id ? <><br /><span className="muted">has an account</span></> : null}</small></td><td className="num tabnum">{peso(u.discount)}</td><td>{u.live ? "Yes" : <span className="muted">No (rejected / unpaid)</span>}</td></tr>)}</tbody>
              </table></div>
            ) : <p className="muted">Not used yet.</p>}
          </ModalButton>
          <br /><small className="muted">{p.per_customer}× per customer</small>
        </Fragment>,
        <span key="s" className={"pill " + PILL[st]}>{st}</span>,
        <div className="acts" key="x">
          <EditPromoButton p={p} today={today} uses={live.length} />
          <ActBtn action={promoAction} fields={{ id: p.id, op: "toggle" }} label={p.active ? "Pause" : "Resume"} cls="btn-ghost" />
          <ActBtn action={promoAction} fields={{ id: p.id, op: "delete" }} label="Delete" cls="btn-ghost" confirm={`Delete ${p.code}? Customers can no longer use it. Bookings that already used it keep their discount.`} />
        </div>,
      ],
    };
  });
  return <DataTable head={["Code", "Discount", "For / who", "Days", "Valid", "Uses", "Status", "Actions"]} rows={rows} empty="No promo codes yet. Create one with + New promo code." />;
}
