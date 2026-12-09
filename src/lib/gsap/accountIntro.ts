import { gsap } from "gsap";

/** My account entrance (spec §21.1, v7.49): the account card on the left drops in from the top; on the right, each section's
 *  name (its h2) slides in from the left and the section's contents (tables, notes, the Book a court button…) slide in from
 *  the right, section by section, top first. accountIntro() sets the start state (call it before paint / while the splash
 *  still covers the page) and returns `play`. `scope` is the page's .acct-grid. */
export function accountIntro(scope: Element) {
  const q = gsap.utils.selector(scope);
  const card = q(".acct-card");
  const main = scope.querySelector(".acct-main");
  // each section: a .stack holding an h2 and its contents; anything else in the column (the "contact us" note) is contents on its own
  const sections = Array.from(main?.children ?? []).map((el) => {
    const h = el.querySelector(":scope > h2");
    return h ? { name: [h], body: Array.from(el.children).filter((c) => c !== h) } : { name: [], body: [el] };
  });
  const names = sections.flatMap((s) => s.name), bodies = sections.flatMap((s) => s.body);
  const ctx = gsap.context(() => {
    if (card.length) gsap.set(card, { autoAlpha: 0, y: -60 });
    if (names.length) gsap.set(names, { autoAlpha: 0, x: -80 });
    if (bodies.length) gsap.set(bodies, { autoAlpha: 0, x: 80 });
  }, scope);
  const play = () => ctx.add(() => {
    const tl = gsap.timeline({ defaults: { ease: "expo.out", duration: 0.9, clearProps: "transform,opacity,visibility" } });
    if (card.length) tl.to(card, { autoAlpha: 1, y: 0 }, 0.15);
    sections.forEach((s, i) => {
      const at = 0.25 + i * 0.12;
      if (s.name.length) tl.to(s.name, { autoAlpha: 1, x: 0 }, at);
      tl.to(s.body, { autoAlpha: 1, x: 0, stagger: 0.08 }, at + 0.08);
    });
  });
  return { play, revert: () => ctx.revert() };
}

/** Account button click (v7.48): the person icon squashes, bounces up with a slight tilt and settles (about 0.5 s). */
export function iconPop(icon: Element) {
  gsap.killTweensOf(icon);
  gsap.timeline({ defaults: { transformOrigin: "50% 60%" } })
    .to(icon, { scaleX: 0.72, scaleY: 0.8, y: 2, duration: 0.12, ease: "power2.in" })
    .to(icon, { scale: 1.18, y: -2, rotation: -6, duration: 0.16, ease: "power2.out" })
    .to(icon, { scale: 1, y: 0, rotation: 0, duration: 0.3, ease: "back.out(3)", clearProps: "transform" });
}
