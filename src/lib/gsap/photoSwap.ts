import { gsap } from "gsap";

/** Court card photo change (spec §4, v7.11): the new photo pushes in from the side being moved toward (0.6 s, power3.inOut),
 *  settling from a slight zoom (1.12 → 1), while the old one drifts a third of the way the other way and dims, then is hidden.
 *  dir = 1 for next (comes in from the right), -1 for previous. Reduced motion: a quick crossfade, no movement.
 *  A click mid-change finishes the running change at once before starting the next. */
const running = new WeakMap<Element, gsap.core.Animation>(); // the change in progress, per carousel

export function photoSwap(from: HTMLElement, to: HTMLElement, dir: number) {
  // every slide and its photo, so a click mid-change drops the half-finished one cleanly
  const slides = Array.from(from.parentElement!.querySelectorAll<HTMLElement>(":scope > .cphotos-slide"));
  const all = [...slides, ...slides.map((s) => s.firstElementChild)].filter(Boolean) as Element[];
  running.get(from.parentElement!)?.kill();
  gsap.killTweensOf(all);
  gsap.set(all, { clearProps: "all" });
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  gsap.set(from, { visibility: "visible", zIndex: 1 });
  gsap.set(to, { visibility: "visible", zIndex: 2 });
  const done = () => gsap.set(all, { clearProps: "all" });

  if (reduce) {
    running.set(from.parentElement!, gsap.fromTo(to, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power1.out", onComplete: done }));
    return;
  }
  const tl = gsap.timeline({ defaults: { duration: 0.6, ease: "power3.inOut" }, onComplete: done });
  tl.fromTo(to, { xPercent: 100 * dir }, { xPercent: 0 }, 0)
    .fromTo(to.firstElementChild, { scale: 1.12 }, { scale: 1, duration: 0.8, ease: "power2.out" }, 0)
    .to(from, { xPercent: -35 * dir }, 0)
    .to(from.firstElementChild, { opacity: 0.35 }, 0);
  running.set(from.parentElement!, tl);
}

/** the arrow button's chevron gives a small springy nudge in its direction when clicked */
export function arrowNudge(arrow: Element, dir: number) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.killTweensOf(arrow);
  gsap.fromTo(arrow, { x: 5 * dir }, { x: 0, duration: 0.45, ease: "back.out(3)", clearProps: "transform" });
}
