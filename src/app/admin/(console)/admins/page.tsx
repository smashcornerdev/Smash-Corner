import { Fragment } from "react";
import TabIntro from "@/components/admin/TabIntro";
import TabData from "@/components/admin/TabData";
import { SkelTable } from "@/components/admin/Skeleton";
import { ActBtn } from "@/components/admin/ReasonForm";
import { AddAdminButton } from "@/components/admin/AdminAccountControls";
import { adminAccountAction } from "@/app/actions/admin";
import { isSuper, requireAdmin } from "@/lib/auth";
import { loginsFor } from "@/lib/adminLogins";
import { db, must } from "@/lib/supabase";
import type { Admin } from "@/lib/types";

/* Admin Accounts (spec §7 Access; only super-admins can add or remove super-admins): access is given by email on this list. Adding an admin here also creates their
   login (Clerk), so they never sign up; they sign in at /admin/sign-in with a code sent to their email. */
export default async function AdminsPage() {
  const me = await requireAdmin();
  // v6.01: the note shows at once; the table streams in after it (skeleton until then)
  return (
    <>
      <TabIntro tab="admins" />
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
        <p className="muted" style={{ maxWidth: "70ch" }}>Admin access is given by email: anyone who signs in with a verified email on this list gets the console with its role; every other account is refused. <b>Add admin</b> creates their login, so they don&apos;t sign up: they sign in at <b>/admin/sign-in</b> with their email and a 6-digit code sent to it. All admins receive every notification email. <b>Super-admins</b> see everything. <b>Admins</b> see everything except Reports. Only super-admins can add or remove super-admins. Removing an admin takes effect on their next click.</p>
        <AddAdminButton canAddSuper={isSuper(me)} />
      </div>
      <TabData tab="admins" fallback={<SkelTable cols={6} rows={5} search={false} />}><AdminsData /></TabData>
    </>
  );
}

async function AdminsData() {
  const me = await requireAdmin();
  const list = must(await db().from("admins").select("email, name, role").order("role", { ascending: false }).order("name")) as Admin[];
  // which admins already have a login; if Clerk can't be reached, the column says so instead of failing the page
  const logins = await loginsFor(list.map((a) => a.email)).catch((e) => { console.error(e); return null; });
  const supers = list.filter((a) => a.role === "super_admin").length;
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Login</th><th>Notification emails</th><th>Actions</th></tr></thead>
        <tbody>{list.map((a) => {
          const isMe = a.email === me.email, lastSuper = a.role === "super_admin" && supers <= 1;
          return (
            <tr key={a.email}>
              <td>{a.name}{isMe ? <> <span className="pill waiting">you</span></> : null}</td>
              <td>{a.email}</td>
              <td>{a.role === "super_admin" ? "Super-admin" : "Admin"}</td>
              <td>{!logins ? <span className="muted">Couldn&apos;t check</span> : logins.has(a.email) ? <span className="lime">Ready</span> : (
                <Fragment><span className="muted">Not set up</span><div className="acts" style={{ marginTop: 6 }}><ActBtn action={adminAccountAction} fields={{ login: a.email }} label="Create login" cls="btn-lime" trace /></div></Fragment>
              )}</td>
              <td className="lime">On</td>
              <td>{isMe || lastSuper || (a.role === "super_admin" && !isSuper(me)) ? <span className="muted" style={{ fontSize: ".82rem" }}>{!isMe && lastSuper ? "Last super-admin" : "—"}</span> : (
                <div className="acts"><ActBtn action={adminAccountAction} fields={{ remove: a.email }} label="Remove" cls="btn-ghost" confirm={`Remove ${a.name} (${a.email}) as an admin? They will no longer be able to open the console.`} trace /></div>
              )}</td>
            </tr>
          );
        })}</tbody>
      </table>
    </div>
  );
}
