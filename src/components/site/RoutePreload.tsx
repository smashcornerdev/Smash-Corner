"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PrefetchKind } from "next/dist/client/components/router-reducer/router-reducer-types";

/* Page head start (spec §4, v7.23): on the first public page a visitor opens, once that page has fully loaded and the browser
   is idle, the code for every other customer page is fetched in the background, so moving between pages is instant. Only the
   code and the page shell are fetched, never a page's data: AUTO prefetch stops at the site's loading boundary
   ((site)/loading.tsx) for pages that read the database, and each page still loads its own data when opened. Static pages
   (Gallery, Contact, Policy, Privacy, Terms) come whole, since they have no data. Admin pages are never in this list. Runs once
   per visit (per tab load); skipped when the visitor has asked to save data. /done and /pay/<token> are left out: they need a
   reference only known after submitting. */
const ROUTES = [
  "/", "/courts", "/gallery", "/programs", "/contact", "/book", "/cart", "/request",
  "/account", "/sign-in", "/sign-up", "/policy", "/privacy", "/terms",
];

let started = false;

export default function RoutePreload() {
  const router = useRouter();
  useEffect(() => {
    if (started) return;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let idle = 0, timer = 0;
    const go = () => {
      if (started) return;
      started = true;
      const here = window.location.pathname;
      // AUTO, not router.prefetch's default (FULL), which would also run the page and fetch its data
      for (const r of ROUTES) if (r !== here) router.prefetch(r, { kind: PrefetchKind.AUTO });
    };
    // after the page's own load, then when the browser is idle (or 2 s later where there's no idle callback, e.g. Safari)
    const whenIdle = () => {
      if ("requestIdleCallback" in window) idle = window.requestIdleCallback(go, { timeout: 4000 });
      else timer = setTimeout(go, 2000) as unknown as number;
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
    return () => {
      window.removeEventListener("load", whenIdle);
      if (idle) window.cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, [router]);
  return null;
}
