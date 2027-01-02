"use client";
import { useFormStatus } from "react-dom";
import ModalButton from "@/components/admin/Modal";
import { adminAccountAction } from "@/app/actions/admin";

/* Admin → Admin Accounts: + Add admin (spec §7 Access). Saving adds them to the admin list and creates their login. */
function Submit() {
  const { pending } = useFormStatus();
  return <button className="btn btn-lime" type="submit" disabled={pending} data-trace>{pending ? "Adding…" : "Add admin"}</button>;
}

export function AddAdminButton({ canAddSuper }: { canAddSuper: boolean }) {
  return (
    <ModalButton label="+ Add admin" eyebrow="Admin Accounts" title="Add an admin" trace intro outro>
      <form action={adminAccountAction} className="stack" style={{ gap: 14 }}>
        <p className="muted" style={{ fontSize: ".86rem", margin: 0 }}>Their login is created for them, so they don&apos;t sign up. They sign in at <b>/admin/sign-in</b> with this email and a 6-digit code we email them.</p>
        <label className="f"><span>Name</span><input className="inp" name="name" maxLength={120} autoComplete="off" placeholder="e.g. Maria Santos" required /></label>
        <label className="f"><span>Email</span><input className="inp" name="email" type="email" maxLength={200} autoComplete="off" placeholder="name@smashcorner-qc.com" required /></label>
        <fieldset className="f" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend style={{ fontWeight: 600, marginBottom: 8 }}>Role</legend>
          <label className="check"><input type="radio" name="role" value="admin" defaultChecked /><span><b>Admin</b>: everything except Reports</span></label>
          {canAddSuper ? <label className="check"><input type="radio" name="role" value="super_admin" /><span><b>Super-admin</b>: everything, including Reports</span></label> : null}
        </fieldset>
        <div className="row"><Submit /></div>
      </form>
    </ModalButton>
  );
}
