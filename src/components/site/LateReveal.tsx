"use client";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterSplash } from "@/lib/gsap/afterSplash";
import { sectionReveal } from "@/lib/gsap/sectionReveal";

// the grids / lists straight inside the wrapper (it is display:contents, so `.sec-head + .stack` can't match across it)
const LATE_CARDS = ":scope > :is(.g2, .g3, .g4, .stack) > *";

/* Streamed page parts (spec §4, v7.50): Home, Courts and Programs & Events show their title and fixed text at once and stream
   the parts that read the database (court cards, classes, events) in after it, with a shimmering skeleton until then. The page's
   own scroll reveal (SectionReveal) has already run by the time they arrive and skips anything inside `.late`, so this gives the
   streamed cards the same rise-in, then re-measures the page's scroll triggers, since the content below has moved. */
export default function LateReveal({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sr = sectionReveal(box.current!, LATE_CARDS);
    const stop = afterSplash(() => { sr.play(); ScrollTrigger.refresh(); });
    return () => { stop(); sr.revert(); };
  }, []);
  return <div className="late" ref={box}>{children}</div>;
}
