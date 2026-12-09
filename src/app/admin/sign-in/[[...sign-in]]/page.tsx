import Link from "next/link";
import { Show, SignIn } from "@clerk/nextjs";
import { Arrow } from "@/components/art";
import SigningIn from "@/components/admin/SigningIn";

/* Admin sign in (Clerk). Only emails on the admin list get into the console (spec §7 Access). Admins sign in with their email
   and a 6-digit code sent to it; their login is created when a super-admin adds them (Admin → Admin Accounts).
   Once signed in, the form is swapped for a "Signing you in…" screen while the console loads. */
export default function AdminSignIn() {
  return (
    <div className="login">
      <div className="stack" style={{ alignItems: "center" }}>
        <Show when="signed-out">
          {/* admins don't sign up: a super-admin adds them and their login is made for them, so the "Sign up" link is hidden */}
          <SignIn routing="path" path="/admin/sign-in" forceRedirectUrl="/admin" appearance={{ elements: { footerAction: { display: "none" } } }} />
          <Link href="/" style={{ fontSize: ".88rem" }}><Arrow dir="l" /> Back to website</Link>
        </Show>
        <Show when="signed-in"><SigningIn /></Show>
      </div>
    </div>
  );
}
