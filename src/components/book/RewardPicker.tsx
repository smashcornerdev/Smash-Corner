"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { checkCartRewardAction } from "@/app/actions/booking";
import type { AppliedReward, MyReward } from "@/lib/loyaltyText";

/* Loyalty rewards at checkout (spec §21.3). Signed in with rewards: pick one (or none); the ₱ it takes off is checked on the
   server after the promo code, and again when the request is sent. Signed in without: progress. Guests: a Sign in link. */
export type CheckoutLoyalty = { signedIn: boolean; rewards: MyReward[]; progress: string } | null;

export default function RewardPicker({ loyalty, promoCode, applied, onChange, error = "" }: {
  loyalty: CheckoutLoyalty; promoCode: string; applied: AppliedReward | null; onChange: (r: AppliedReward | null) => void; error?: string;
}) {
  const [sel, setSel] = useState("");
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const first = useRef(true);
  const choose = (id: string) => {
    setSel(id);
    if (!id) { setErr(""); onChange(null); return; }
    start(async () => {
      const r = await checkCartRewardAction(id, promoCode);
      if (r.ok) { setErr(""); onChange(r.reward); } else { setErr(r.error); setSel(""); onChange(null); }
    });
  };
  // a promo code added or removed changes what the reward takes off: check it again
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (sel) choose(sel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promoCode]);
  // the server took the reward off (it no longer applies)
  useEffect(() => { if (!applied && error) setSel(""); }, [applied, error]);

  if (!loyalty) return null;
  if (!loyalty.signedIn) {
    const back = typeof window === "undefined" ? "/request" : window.location.pathname;
    return <small className="muted">Loyalty rewards: completed bookings earn free hours and discounts. <Link href={`/sign-in?redirect_url=${encodeURIComponent(back)}`}>Sign in</Link> to collect them.</small>;
  }
  const avail = loyalty.rewards.filter((r) => r.available > 0);
  if (!avail.length) return loyalty.progress ? <small className="muted">Loyalty: {loyalty.progress}</small> : null;
  return (
    <fieldset className="stack" style={{ border: 0, padding: 0, margin: "6px 0 0", gap: 6 }}>
      <legend style={{ fontWeight: 600, marginBottom: 4 }}>Use a loyalty reward</legend>
      <label className="check"><input type="radio" name="rewardPick" checked={!sel} disabled={pending} onChange={() => choose("")} /><span>Don&apos;t use a reward</span></label>
      {avail.map((r) => (
        <label className="check" key={r.id}>
          <input type="radio" name="rewardPick" checked={sel === r.id} disabled={pending} onChange={() => choose(r.id)} />
          <span>{r.text}{r.label ? <><br /><small className="muted">{r.label}{r.available > 1 ? ` · ${r.available} available` : ""}</small></> : r.available > 1 ? <><br /><small className="muted">{r.available} available</small></> : null}</span>
        </label>
      ))}
      {pending ? <small className="muted">Checking…</small> : null}
      {applied?.note ? <small className="muted">{applied.note}</small> : null}
      {err || error ? <em className="err">{err || error}</em> : null}
    </fieldset>
  );
}
