import type { Metadata } from "next";
import Link from "next/link";
import { ClerkLoaded, SignUp } from "@clerk/nextjs";
import { PageTop } from "@/components/ui";
import VerifyEmailLink from "@/components/account/VerifyEmailLink";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

/* Customer sign up (spec §21.1). Clerk checks the email with a verification link; the mobile number is added in My account.
   The "Verify your email" step (/sign-up/verify-email-address) is our own (v7.21): Clerk's card sends a new link on every
   page load, so refreshing sent another email. Ours sends one only on first opening and on "Resend verification email". */
/** after signing in or up: /signed-in sends admins to the console and everyone else back to `redirect_url` (or My account) */
const done = (back?: string) => `/signed-in${back ? `?next=${encodeURIComponent(back)}` : ""}`;

export default async function CustomerSignUp({ params, searchParams }: {
  params: Promise<{ "sign-up"?: string[] }>;
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  const [{ "sign-up": step }, sp] = await Promise.all([params, searchParams]);
  const verifying = step?.length === 1 && step[0] === "verify-email-address";
  return (
    <>
      <PageTop notHeading eyebrow="My account" title="Create your account" lead="Book faster and see all your bookings in one place." />
      <section className="wrap auth-wrap">
        {verifying
          ? <ClerkLoaded><VerifyEmailLink done={done(sp.redirect_url)} /></ClerkLoaded>
          : <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" forceRedirectUrl={done(sp.redirect_url)} />}
        <p className="muted" style={{ fontSize: ".88rem", textAlign: "center" }}>No account needed to book. <Link href="/book">Book as a guest</Link></p>
      </section>
    </>
  );
}
