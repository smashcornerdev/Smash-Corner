"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import ModalButton from "@/components/admin/Modal";
import { rewardAction } from "@/app/actions/admin";
import { REWARD_KIND, type Reward, type RewardKind } from "@/lib/loyaltyText";

/* Management → Loyalty Rewards (spec §21.3): + New reward and Edit open the same form in a modal. */
function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button className="btn btn-lime" type="submit" disabled={pending} data-trace>{pending ? "Saving…" : label}</button>;
}

const VALUE: Record<Exclude<RewardKind, "equipment">, { label: string; ph: string; max?: number }> = {
  hours: { label: "Free court hours *", ph: "e.g. 1", max: 15 },
  percent: { label: "Percent off *", ph: "e.g. 20", max: 100 },
  amount: { label: "Amount off (₱) *", ph: "e.g. 200" },
};

function RewardForm({ r, uses }: { r?: Reward; uses?: number }) {
  const [kind, setKind] = useState<RewardKind>(r?.kind ?? "hours");
  const v = kind === "equipment" ? null : VALUE[kind];
  return (
    <form action={rewardAction} className="stack" style={{ gap: 16 }}>
      {r ? <input type="hidden" name="id" value={r.id} /> : null}
      {uses ? <p className="muted" style={{ fontSize: ".86rem", margin: 0 }}>This reward has been used {uses} time{uses > 1 ? "s" : ""}. Changes apply to new uses only; changing the bookings needed recalculates who has earned it.</p> : null}
      <div className="form-grid">
        <label className="f"><span>Name (customers see it) *</span><input className="inp" name="label" defaultValue={r?.label ?? ""} maxLength={60} required placeholder="e.g. 10-booking free hour" /></label>
        <label className="f"><span>Completed bookings needed *</span><input className="inp" name="bookings_needed" type="number" min={1} max={500} step={1} defaultValue={r?.bookings_needed ?? 10} required inputMode="numeric" />
          <small className="muted">Court bookings made while signed in, approved, and played (the time has passed).</small></label>
      </div>

      <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0, gap: 10 }}>
        <legend style={{ fontWeight: 600, marginBottom: 8 }}>Reward *</legend>
        <div className="seg">
          {(Object.keys(REWARD_KIND) as RewardKind[]).map((k) => (
            <label key={k}><input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} /> {REWARD_KIND[k]}</label>
          ))}
        </div>
        {v ? (
          <div className="form-grid">
            <label className="f"><span>{v.label}</span><input key={kind} className="inp" name="value" type="number" min={1} max={v.max} step={1} defaultValue={r?.kind === kind ? r.value ?? "" : ""} required inputMode="numeric" placeholder={v.ph} />
              {kind === "hours" ? <small className="muted">The first hours of the booking are free (court fee only; entry fees and equipment are still charged).</small> : null}</label>
            {kind === "percent" ? (
              <label className="f"><span>Maximum discount (₱)</span><input className="inp" name="max_discount" type="number" min={1} step={1} defaultValue={r?.max_discount ?? ""} placeholder="No cap" inputMode="numeric" /><small className="muted">Blank = no cap.</small></label>
            ) : null}
          </div>
        ) : <small className="muted">All equipment rental fees on the booking are free.</small>}
      </fieldset>

      <label className="check"><input type="checkbox" name="repeats" defaultChecked={r?.repeats ?? true} /><span>Earn it again every time (e.g. every 10 completed bookings). Unticked: earned once.</span></label>
      <label className="check"><input type="checkbox" name="active" defaultChecked={r?.active ?? true} /><span>Active (customers can earn and use it)</span></label>
      <p className="muted" style={{ fontSize: ".82rem", margin: 0 }}>Only customers signed in to an account earn and use rewards, on court bookings. One reward per checkout; it can be combined with a promo code. A used reward is given back if the booking is rejected, unpaid or cancelled.</p>
      <div className="row"><Submit label={r ? "Save changes" : "Create reward"} /><button className="btn btn-ghost" type="button" data-close>Cancel</button></div>
    </form>
  );
}

export function NewRewardButton() {
  return <ModalButton label="+ New reward" eyebrow="New loyalty reward" title="Create a loyalty reward" wide trace intro outro><RewardForm /></ModalButton>;
}
export function EditRewardButton({ r, uses }: { r: Reward; uses: number }) {
  return <ModalButton label="Edit" cls="btn-ghost btn-sm" eyebrow="Edit loyalty reward" title={r.label} wide intro outro><RewardForm r={r} uses={uses} /></ModalButton>;
}
