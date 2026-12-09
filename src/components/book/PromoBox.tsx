"use client";
import { useState, useTransition } from "react";
import type { PromoResult } from "@/app/actions/booking";
import type { AppliedPromo } from "@/lib/promoText";

/* Promo code box at checkout (spec §21.4): type a code and Apply; once accepted it shows "CODE applied" with Remove.
   `error`: a message from outside (the code stopped applying when the request was sent). */
export default function PromoBox({ applied, check, onChange, error = "" }: {
  applied: AppliedPromo | null; check: (code: string) => Promise<PromoResult>; onChange: (p: AppliedPromo | null) => void; error?: string;
}) {
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const apply = () => start(async () => {
    const c = code.trim().toUpperCase();
    if (!c) { setErr("Enter a promo code."); return; }
    const r = await check(c);
    if (r.ok) { setErr(""); onChange(r.promo); } else setErr(r.error);
  });
  if (applied) {
    return (
      <div className="stack" style={{ gap: 4 }}>
        <div className="promo-on"><span><b className="promo-code">{applied.code}</b> applied{applied.label ? ` · ${applied.label}` : ""}</span><button type="button" className="linkbtn" onClick={() => { onChange(null); setCode(""); }}>Remove</button></div>
        {applied.note ? <small className="muted">{applied.note}</small> : null}
      </div>
    );
  }
  return (
    <div className="stack" style={{ gap: 4 }}>
      <div className="promo-row">
        <input className="inp promo-code" value={code} placeholder="Promo code" aria-label="Promo code" maxLength={20} autoComplete="off"
          onChange={(e) => setCode(e.target.value.toUpperCase())} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } }} />
        <button type="button" className="btn btn-ghost btn-sm" disabled={pending} onClick={apply}>{pending ? "Checking…" : "Apply"}</button>
      </div>
      {err || error ? <em className="err">{err || error}</em> : null}
    </div>
  );
}
