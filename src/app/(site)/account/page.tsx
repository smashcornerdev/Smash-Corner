import type { Metadata } from "next";
import Link from "next/link";
import AccountCard from "@/components/account/AccountCard";
import AccountIntro from "@/components/account/AccountIntro";
import HistoryTables from "@/components/account/History";
import LoyaltyCard from "@/components/account/LoyaltyCard";
import { customerLoyalty } from "@/lib/loyalty";
import { PageTop } from "@/components/ui";
import { getCustomer } from "@/lib/customer";
import { customerHistory } from "@/lib/flows/customers";
import { fmtDay } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My Account", robots: { index: false } };

/* My account (spec §21.1): the customer's bookings, class registrations and waitlist spots, including guest bookings made
   with the account's verified email. Signed-out visitors are sent to /sign-in by the middleware. */
export default async function AccountPage() {
  const c = await getCustomer();
  if (!c) {
    // signed in with Clerk but no verified email yet (or the session just ended)
    return (
      <>
        <PageTop eyebrow="My account" title="Your bookings in one place" lead="Sign in to see your court bookings, class registrations and waitlist spots." />
        <section className="wrap sec" style={{ paddingTop: 20 }}>
          <div className="empty"><p>You are not signed in, or your email isn&apos;t verified yet.</p>
            <div className="row" style={{ justifyContent: "center" }}><Link href="/sign-in" className="btn btn-lime">Sign in</Link><Link href="/sign-up" className="btn btn-ghost">Create an account</Link></div>
          </div>
        </section>
      </>
    );
  }
  const [h, loyalty] = await Promise.all([customerHistory(c), customerLoyalty(c.user_id)]);
  const first = (c.name || c.email).split(/[\s@]/)[0];
  return (
    <>
      <PageTop eyebrow="My account" title={`Hi, ${first}!`} lead="Your bookings, classes and waitlist spots at Smash Corner." />
      <section className="wrap" style={{ paddingBlock: "24px 60px" }}>
        <div className="acct-grid">
          <AccountCard name={c.name} email={c.email} phone={c.phone} since={fmtDay(c.created_at)} />
          <div className="stack acct-main" style={{ gap: 28, minWidth: 0 }}>
            <LoyaltyCard l={loyalty} />
            <HistoryTables h={h} />
            <div className="banner" style={{ fontSize: ".88rem" }}>To cancel or reschedule, <Link href="/contact">contact us</Link>. Online cancellation is not available.</div>
          </div>
        </div>
        <AccountIntro />
      </section>
    </>
  );
}
