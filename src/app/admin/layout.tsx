import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin Console", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/* Clerk's provider is in the root layout (shared with customer accounts, spec §21.1); admin pages pass their own
   sign-in / sign-out URLs (/admin/sign-in), and only emails on the admin list get into the console (spec §7 Access). */
export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return children;
}
