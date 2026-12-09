"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Profile } from "./useProfile";

/* Above the details on booking forms (spec §21.1): "Booking as Name…" when signed in, else an optional Sign in link. */
export default function AcctNote({ p }: { p: Profile | null }) {
  const path = usePathname();
  if (!p) return null;
  const back = typeof window === "undefined" ? path : window.location.pathname + window.location.search;
  return (
    <p className="muted acct-note">
      {p.signedIn
        ? <>Booking as <b style={{ color: "var(--fg)" }}>{p.name || p.email}</b>. It will show in <Link href="/account">My account</Link>.</>
        : <>Have an account? <Link href={`/sign-in?redirect_url=${encodeURIComponent(back)}`}>Sign in</Link> to fill in your details. Booking as a guest works too.</>}
    </p>
  );
}
