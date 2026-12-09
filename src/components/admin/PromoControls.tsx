"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import ModalButton from "@/components/admin/Modal";
import { promoAction } from "@/app/actions/admin";
import { DAY_SHORT, PROMO_FOR, PROMO_WHO, WEEKDAYS, WEEKENDS, type Promo, type PromoAudience, type PromoFor } from "@/lib/promoText";

/* Management → Promo Codes (spec §21.4): + New promo code and Edit open the same form in a modal. */
function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button className="btn btn-lime" type="submit" disabled={pending} data-trace>{pending ? "Saving…" : label}</button>;
}

const ALL = [0, 1, 2, 3, 4, 5, 6];
const ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon first
const randomCode = () => Array.from({ length: 8 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");

function PromoForm({ p, today, uses }: { p?: Promo; today: string; uses?: number }) {
  const [code, setCode] = useState(p?.code ?? "");
  const [kind, setKind] = useState(p?.kind ?? "percent");
  const [days, setDays] = useState<number[]>(p?.days ?? ALL);
  const [unl, setUnl] = useState(p ? p.max_uses == null : false);
  const sameAs = (l: number[]) => l.length === days.length && l.every((d) => days.includes(d));
  const preset = (label: string, l: number[]) => (
    <button type="button" className={"btn btn-sm " + (sameAs(l) ? "btn-lime" : "btn-ghost")} aria-pressed={sameAs(l)} onClick={() => setDays(l)}>{label}</button>
  );
  return (
    <form action={promoAction} className="stack" style={{ gap: 16 }}>
      {p ? <input type="hidden" name="id" value={p.id} /> : null}
      {uses ? <p className="muted" style={{ fontSize: ".86rem", margin: 0 }}>This code has been used {uses} time{uses > 1 ? "s" : ""}. Changes apply to new uses only.</p> : null}
      <div className="form-grid">
        <label className="f"><span>Code *</span>
          <div className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
            <input className="inp promo-code" name="code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""))} placeholder="e.g. WEEKEND20" maxLength={20} required autoComplete="off" />
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCode(randomCode())}>Generate</button>
          </div>
          <small className="muted">3–20 letters, numbers or dashes. Customers type this at checkout.</small>
        </label>
        <label className="f"><span>Description (customers see it)</span><input className="inp" name="label" defaultValue={p?.label ?? ""} maxLength={60} placeholder="e.g. Weekend 20% off" /></label>
      </div>

      <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0, gap: 10 }}>
        <legend style={{ fontWeight: 600, marginBottom: 8 }}>Discount *</legend>
        <div className="seg">
          <label><input type="radio" name="kind" value="percent" checked={kind === "percent"} onChange={() => setKind("percent")} /> Percent off (%)</label>
          <label><input type="radio" name="kind" value="amount" checked={kind === "amount"} onChange={() => setKind("amount")} /> Fixed amount (₱)</label>
        </div>
        <div className="form-grid">
          <label className="f"><span>{kind === "percent" ? "Percent off *" : "Amount off (₱) *"}</span><input className="inp" name="value" type="number" min={1} max={kind === "percent" ? 100 : undefined} step={1} defaultValue={p?.value ?? ""} required inputMode="numeric" placeholder={kind === "percent" ? "e.g. 20" : "e.g. 150"} /></label>
          {kind === "percent" ? (
            <label className="f"><span>Maximum discount (₱)</span><input className="inp" name="max_discount" type="number" min={1} step={1} defaultValue={p?.max_discount ?? ""} placeholder="No cap" inputMode="numeric" /><small className="muted">The most a percent code can take off one checkout. Blank = no cap.</small></label>
          ) : null}
        </div>
      </fieldset>

      <div className="form-grid">
        <label className="f"><span>Can be used for *</span>
          <select className="inp" name="applies_to" defaultValue={p?.applies_to ?? "both"}>{(Object.keys(PROMO_FOR) as PromoFor[]).map((k) => <option key={k} value={k}>{PROMO_FOR[k]}</option>)}</select>
        </label>
        <label className="f"><span>Who can use it *</span>
          <select className="inp" name="audience" defaultValue={p?.audience ?? "everyone"}>{(Object.keys(PROMO_WHO) as PromoAudience[]).map((k) => <option key={k} value={k}>{PROMO_WHO[k]}</option>)}</select>
          <small className="muted">“Customers with an account” must be signed in at checkout.</small>
        </label>
      </div>

      <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0, gap: 10 }}>
        <legend style={{ fontWeight: 600, marginBottom: 8 }}>Days it can be used *</legend>
        <div className="row" style={{ gap: 8 }}>{preset("Every day", ALL)}{preset("Weekdays", WEEKDAYS)}{preset("Weekends", WEEKENDS)}</div>
        <div className="seg">
          {ORDER.map((d) => (
            <label key={d}><input type="checkbox" name="day" value={d} checked={days.includes(d)} onChange={(e) => setDays(e.target.checked ? [...days, d] : days.filter((x) => x !== d))} /> {DAY_SHORT[d]}</label>
          ))}
        </div>
        <small className="muted">The day the court is booked for, or the day of the class or event. In a cart with several days, only the bookings on these days get the discount.</small>
      </fieldset>

      <div className="form-grid">
        <label className="f"><span>Valid from *</span><input className="inp" name="starts_on" type="date" defaultValue={p?.starts_on ?? today} required /></label>
        <label className="f"><span>Valid until</span><input className="inp" name="ends_on" type="date" defaultValue={p?.ends_on ?? ""} /><small className="muted">Last day it can be used. Blank = no end date.</small></label>
        <label className="f"><span>Total uses * <small className="muted">(by everyone)</small></span>
          <input className="inp" name="max_uses" type="number" min={1} step={1} defaultValue={p?.max_uses ?? ""} placeholder="e.g. 100" disabled={unl} required={!unl} inputMode="numeric" />
          <label className="check" style={{ marginTop: 4 }}><input type="checkbox" name="unlimited" checked={unl} onChange={(e) => setUnl(e.target.checked)} /><span>Unlimited</span></label>
        </label>
        <label className="f"><span>Uses per customer *</span><input className="inp" name="per_customer" type="number" min={1} max={99} step={1} defaultValue={p?.per_customer ?? 1} required inputMode="numeric" /><small className="muted">Counted by email address (and account, when signed in).</small></label>
        <label className="f"><span>Minimum spend (₱)</span><input className="inp" name="min_spend" type="number" min={1} step={1} defaultValue={p?.min_spend ?? ""} placeholder="None" inputMode="numeric" /></label>
      </div>
      <label className="check"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /><span>Active (customers can use it between the dates above)</span></label>
      <p className="muted" style={{ fontSize: ".82rem", margin: 0 }}>A use is counted when the customer sends the request, and given back if it is rejected or goes unpaid.</p>
      <div className="row"><Submit label={p ? "Save changes" : "Create code"} /><button className="btn btn-ghost" type="button" data-close>Cancel</button></div>
    </form>
  );
}

export function NewPromoButton({ today }: { today: string }) {
  return <ModalButton label="+ New promo code" eyebrow="New promo code" title="Create a discount code" wide trace intro outro><PromoForm today={today} /></ModalButton>;
}
export function EditPromoButton({ p, today, uses }: { p: Promo; today: string; uses: number }) {
  return <ModalButton label="Edit" cls="btn-ghost btn-sm" eyebrow="Edit promo code" title={p.code} wide intro outro><PromoForm p={p} today={today} uses={uses} /></ModalButton>;
}
