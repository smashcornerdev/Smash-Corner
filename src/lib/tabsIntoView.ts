/** Book page (spec §6, v7.12; built v7.50): scrolls so the Court booking / Class / event tabs sit at the top of the screen, just
 *  under the site header. Called on every step change: a court or date picked, Continue, a progress-bar jump, a slot being
 *  taken, switching tabs, choosing a class, submitting a class registration or starting another. Glides there (jumps with
 *  reduced motion). Client only. */
export function tabsIntoView() {
  const tabs = document.querySelector<HTMLElement>(".mode-sw");
  if (!tabs) return;
  const head = document.querySelector(".site-head")?.getBoundingClientRect().bottom ?? 0;
  const y = Math.max(0, Math.round(window.scrollY + tabs.getBoundingClientRect().top - head - 12));
  if (Math.abs(window.scrollY - y) < 2) return;
  window.scrollTo({ top: y, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
