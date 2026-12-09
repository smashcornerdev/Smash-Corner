import type { Metadata } from "next";
import Link from "next/link";
import RequestForm from "@/components/book/RequestForm";
import { PageTop } from "@/components/ui";
import { cartLines } from "@/lib/flows/cartview";
import { sessionId } from "@/lib/session";
import { getCustomer } from "@/lib/customer";
import { customerLoyalty, getRewards } from "@/lib/loyalty";
import { progressLine } from "@/lib/loyaltyText";
import type { CheckoutLoyalty } from "@/components/book/RewardPicker";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Booking Request", robots: { index: false } };

/* Checkout step 1 (spec §6 Send request): nothing is paid until an admin approves the request. Loyalty rewards (spec §21.3):
   a signed-in customer's rewards and progress; guests see a Sign in note while any reward is active. */
async function checkoutLoyalty(): Promise<CheckoutLoyalty> {
  const c = await getCustomer();
  if (!c) return (await getRewards({ activeOnly: true })).length ? { signedIn: false, rewards: [], progress: "" } : null;
  const l = await customerLoyalty(c.user_id);
  return l.rewards.length ? { signedIn: true, rewards: l.rewards, progress: progressLine(l) } : null;
}
export default async function RequestPage() {
  const lines = await cartLines(await sessionId());
  if (!lines.length) {
    return (
      <>
        <PageTop eyebrow="Booking request" title="Nothing to send" />
        <section className="wrap sec" style={{ paddingTop: 20 }}><div className="empty"><p>Your cart is empty.</p><Link href="/book" className="btn btn-lime">Book a court</Link></div></section>
      </>
    );
  }
  const loyalty = await checkoutLoyalty();
  return (
    <>
      <PageTop eyebrow="Booking request" title="Send your booking request" lead="No payment yet. An admin reviews your request first. Once it's approved, we email you the payment details and you have 24 hours to pay." />
      <section className="wrap" style={{ paddingBlock: "24px 60px" }}>
        <div className="book-grid">
          <RequestForm lines={lines.map((l) => ({ id: l.id, court: l.court, date: l.date, hours: l.hours, total: l.total }))} loyalty={loyalty} />
        </div>
      </section>
    </>
  );
}
