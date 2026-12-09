import type { Metadata } from "next";
import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { PageTop } from "@/components/ui";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

/* Customer sign in (spec §21.1, Clerk). Optional: booking as a guest still works. Clerk sends the customer back to the
   page they came from (?redirect_url=…), else to My account. */
/** after signing in or up: /signed-in sends admins to the console and everyone else back to `redirect_url` (or My account) */
const done = (back?: string) => `/signed-in${back ? `?next=${encodeURIComponent(back)}` : ""}`;

export default async function CustomerSignIn({ searchParams }: { searchParams: Promise<{ redirect_url?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <PageTop notHeading eyebrow="My account" title="Sign in" />
      <section className="wrap auth-wrap">
        <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" forceRedirectUrl={done(sp.redirect_url)} />
        <p className="muted" style={{ fontSize: ".88rem", textAlign: "center" }}>No account needed to book. <Link href="/book">Book as a guest</Link></p>
      </section>
    </>
  );
}
