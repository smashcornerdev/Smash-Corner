"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";

export type Profile = { signedIn: boolean; name?: string; email?: string; phone?: string };

/* The signed-in customer's details (spec §21.1), loaded once Clerk knows who is signed in. null while loading. */
export function useProfile(): Profile | null {
  const { isLoaded, userId } = useAuth();
  const [p, setP] = useState<Profile | null>(null);
  useEffect(() => {
    if (!isLoaded) return;
    if (!userId) { setP({ signedIn: false }); return; }
    let live = true;
    fetch("/api/me", { cache: "no-store" }).then((r) => (r.ok ? r.json() : { signedIn: false })).then((d) => live && setP(d)).catch(() => live && setP({ signedIn: false }));
    return () => { live = false; };
  }, [isLoaded, userId]);
  return p;
}
