"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SignOutButton, useClerk } from "@clerk/nextjs";
import { updateProfileAction } from "@/app/actions/account";
import { validPhone } from "@/lib/format";

/* My account side card (spec §21.1): name, member since, email, mobile; Edit profile, email & password (Clerk), Sign out.
   A new account has no mobile number yet, so the form opens straight away until one is saved. */
export default function AccountCard({ name, email, phone, since }: { name: string; email: string; phone: string; since: string }) {
  const router = useRouter();
  const clerk = useClerk();
  const [edit, setEdit] = useState(!name || !phone);
  const [f, setF] = useState({ name, phone });
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const shown = name || email;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr("Enter your full name.");
    if (!validPhone(f.phone)) return setErr("Enter a valid mobile number, e.g. 0917 123 4567.");
    setErr("");
    start(async () => {
      const r = await updateProfileAction({ name: f.name.trim(), phone: f.phone.trim() });
      if (!r.ok) return setErr(r.error ?? "Something went wrong.");
      setEdit(false);
      router.refresh();
    });
  };

  return (
    <aside className="panel acct-card">
      <div style={{ minWidth: 0 }}><b style={{ fontSize: "1.05rem", overflowWrap: "anywhere" }}>{shown}</b><br /><small className="muted">Member since {since}</small></div>
      {edit ? (
        <form className="stack" onSubmit={save} noValidate>
          {!name || !phone ? <p className="muted" style={{ fontSize: ".86rem" }}>Add your name and mobile number. We use them to fill in your bookings.</p> : null}
          <label className="f"><span>Full name</span><input className="inp" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label className="f"><span>Mobile number</span><input className="inp" type="tel" autoComplete="tel" placeholder="0917 123 4567" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
          <label className="f"><span>Email</span><input className="inp" type="email" value={email} disabled /></label>
          {err ? <em className="err">{err}</em> : null}
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn-lime btn-sm" type="submit" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
            {name && phone ? <button className="btn btn-ghost btn-sm" type="button" onClick={() => { setEdit(false); setF({ name, phone }); setErr(""); }}>Cancel</button> : null}
          </div>
        </form>
      ) : (
        <div className="acct-lines">
          <div><small>Email</small><span>{email}</span></div>
          <div><small>Mobile number</small><span>{phone}</span></div>
        </div>
      )}
      <div className="row" style={{ gap: 8 }}>
        {!edit ? <button className="btn btn-ghost btn-sm" onClick={() => setEdit(true)}>Edit profile</button> : null}
        {/* email changes (with a new verification code) and passwords are handled by Clerk */}
        <button className="btn btn-ghost btn-sm" onClick={() => clerk.openUserProfile()}>Email &amp; password</button>
        <SignOutButton redirectUrl="/"><button className="btn btn-ghost btn-sm">Sign out</button></SignOutButton>
      </div>
    </aside>
  );
}
