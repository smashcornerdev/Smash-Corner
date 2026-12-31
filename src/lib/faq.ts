import { ENTRY_FEE } from "./config";

/* FAQ (spec §3, on the Contact page since v4.60). Draft wording for the client to review. */
export const FAQ: [q: string, a: string][] = [
  ["How do I book a court?", "Choose a court, date and time on the Book page, add it to your cart and send your request. Once an admin approves it, we email you the payment details. Pay within 24 hours and upload your proof of payment. Items in your cart are held for 15 minutes while you finish your request."],
  ["How much does a court cost?", `Each court has an hourly rate, shown on the Courts page and when you book. There is also a ₱${ENTRY_FEE} entry fee for each player, charged once per booking. Equipment rental is extra.`],
  ["When is my booking confirmed?", "After you pay and an admin checks your proof of payment. You get an email once it is confirmed. We review payments within 24 hours, usually much sooner."],
  ["Which payment methods do you accept?", "BDO, BPI, GCash and Maya. The account details are in your approval email; please pay the exact amount shown."],
  ["Can I cancel or reschedule online?", "No. Please contact us and an admin will update your booking. Refunds when you cancel: 100% if 48 hours or more before start, 50% if 24–48 hours before, none after that or for a no-show."],
  ["What is the waitlist?", "If a slot is taken, apply for the waitlist. Once an admin approves you, you are in line. If the slot frees up, the first person in line gets an email with a link that holds the slot for 2 hours."],
  ["Can I rent equipment?", "Yes: rackets, paddles and balls, charged per item, per hour or per session. Add them when you book and they will be ready at the court. Please return them when your time is up."],
  ["What are your opening hours?", "Daily, 7:00 AM to 10:00 PM, in 1-hour slots."],
  ["Do I need an account?", "No. You book as a guest with your name, number and email."],
];
