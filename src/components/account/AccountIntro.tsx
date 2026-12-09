"use client";
import { useLayoutEffect } from "react";
import { accountIntro } from "@/lib/gsap/accountIntro";
import { afterSplash } from "@/lib/gsap/afterSplash";

/* My account entrance (spec §21.1, v7.49): starts once the splash is gone (straight away on client navigation).
   Off with reduced motion: everything is simply there. */
export default function AccountIntro() {
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const grid = document.querySelector("#main .acct-grid");
    if (!grid) return;
    const a = accountIntro(grid);
    const stop = afterSplash(a.play);
    return () => { stop(); a.revert(); };
  }, []);
  return null;
}
