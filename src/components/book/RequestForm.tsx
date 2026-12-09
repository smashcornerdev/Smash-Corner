"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import PromoBox from "./PromoBox";
import RewardPicker, { type CheckoutLoyalty } from "./RewardPicker";
import { checkCartPromoAction, submitRequestAction, type ActionResult } from "@/app/actions/booking";
import { confettiBurst } from "@/lib/gsap/confetti";
import { peso } from "@/lib/format";
import { fmtDate, fmtRange } from "@/lib/time";
import type { AppliedPromo } from "@/lib/promoText";
import type { AppliedReward } from "@/lib/loyaltyText";

export type RequestLine = { id: string; court: string; date: string; hours: number[]; total: number };

/* Checkout step 1 (spec §6 Send request) with the promo code box (spec §21.4) and loyalty rewards (spec §21.3): the form and
   the Requesting summary beside it */
export default function RequestForm({ lines, loyalty = null }: { lines: RequestLine[]; loyalty?: CheckoutLoyalty }) {
  const [promo, setPromo] = useState<AppliedPromo | null>(null);
  const [promoErr, setPromoErr] = useState("");
  const [reward, setReward] = useState<AppliedReward | null>(null);
  const [rewardErr, setRewardErr] = useState("");
  const [state, action, pending] = useActionState<ActionResult, FormData>(async (prev, fd) => {
    const r = await submitRequestAction(prev, fd);
    if (r.promoBad) { setPromo(null); setPromoErr(r.error ?? ""); }
    if (r.rewardBad) { setReward(null); setRewardErr(r.error ?? ""); }
    return r;
  }, { ok: false });
  const sub = lines.reduce((a, l) => a + l.total, 0);
  const total = Math.max(0, sub - (promo?.discount ?? 0) - (reward?.discount ?? 0));
  const free = total <= 0;
  return (
    <>
    <form className="panel" action={action}>
      <input type="hidden" name="promo" value={promo?.code ?? ""} />
      <input type="hidden" name="reward" value={reward?.id ?? ""} />
      {free ? <div className="banner lime"><b>₱0 to pay.</b> This booking costs nothing, so no payment or receipt is needed.</div> : null}
      <div className="stack" style={{ gap: 10 }}>
        <h3>How it works</h3>
        <ol className="muted" style={{ display: "flex", flexDirection: "column", gap: 6, paddingLeft: 22, margin: 0, listStyle: "decimal" }}>
          <li>Send your request. Your time is held while we review it (within 24 hours, usually much sooner).</li>
          {free ? <li>We email you once it&apos;s approved. Nothing to pay, so it&apos;s confirmed straight away.</li> : (
            <>
              <li>Once it&apos;s approved, we email you the amount and payment details.</li>
              <li>Pay within <b>24 hours</b> and upload your receipt on the payment page.</li>
              <li>We verify your payment and email your confirmation.</li>
            </>
          )}
        </ol>
      </div>
      <div className="stack" style={{ gap: 10 }}>
        <h3>Confirm</h3>
        <label className="check"><input type="checkbox" name="agree" /><span>I agree to the <Link href="/policy">Booking & Refund Policy</Link>.</span></label>
      </div>
      {state.error ? <em className="err">{state.error}</em> : null}
      <div className="row">
        {/* confetti (GSAP confettiBurst, v5.43) when the request is sent off; not when the policy box is still unticked, since
            that click only shows an error. The pieces live on <body>, so they keep falling over the confirmation page */}
        <button className="btn btn-lime no-edge" type="submit" disabled={pending}
          onClick={(e) => { if (e.currentTarget.form?.querySelector<HTMLInputElement>("input[name=agree]")?.checked) confettiBurst(e.currentTarget); }}>
          {pending ? "Sending…" : "Send booking request"}
        </button>
        <Link href="/cart" className="btn btn-ghost">Back to cart</Link>
      </div>
    </form>
    <aside className="summary">
      <h4>Requesting</h4>
      {lines.map((l) => <div className="line" key={l.id}><span>{l.court}<br /><small>{fmtDate(l.date)} · {fmtRange(l.hours)}</small></span><span className="tabnum">{peso(l.total)}</span></div>)}
      {sub > 0 ? <PromoBox applied={promo} check={checkCartPromoAction} onChange={(p) => { setPromo(p); setPromoErr(""); }} error={promoErr} /> : null}
      {promo ? <div className="line"><span>Promo <b className="promo-code">{promo.code}</b>{promo.label ? <><br /><small>{promo.label}</small></> : null}</span><span className="tabnum lime">−{peso(promo.discount)}</span></div> : null}
      {sub > 0 ? <RewardPicker loyalty={loyalty} promoCode={promo?.code ?? ""} applied={reward} error={rewardErr} onChange={(r) => { setReward(r); setRewardErr(""); }} /> : null}
      {reward ? <div className="line"><span>Loyalty reward<br /><small>{reward.label}</small></span><span className="tabnum lime">−{peso(reward.discount)}</span></div> : null}
      <div className="line total"><span>Total</span><span className="tabnum">{peso(total)}</span></div>
      {total > 0 ? <p className="muted" style={{ fontSize: ".78rem" }}>You pay this after your request is approved.</p> : null}
    </aside>
    </>
  );
}
