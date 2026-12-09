"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { Arrow } from "@/components/art";
import { SecHead } from "@/components/ui";
import PeTabs from "@/components/site/PeTabs";
import CourtFrame, { PhotoFrame } from "@/components/site/CourtFrame";
import { GALLERY_SECTIONS, courtsSection, sectionTiles, type CourtPhotoSet, type GalleryTile } from "@/lib/gallery";
import { afterSplash } from "@/lib/gsap/afterSplash";

const LINE = 0.88; // while scrolling, a photo rises in once its top passes 88% of the way down the screen (same spot as the site's scroll reveals)
const DONE = { clearProps: "transform,opacity,visibility" };

/* Gallery (spec §3, v6.52): three sections with sticky Venue / Courts / In Play jump tabs (PeTabs, as on Programs & Events):
   "Inside Smash Corner" (venue photos, v7.35), "Three courts, up close" (each court's card photos in a titled row of squares,
   v7.36; passed in by the page) and "On the court" (8 action photos in 4 columns of 2 that end flush, v7.34). The masonry
   sections are uncropped, 4 columns that go in pairs (the pairs stack into 2 columns on phones). Photos load lazily as they
   scroll into view. One lightbox runs through every photo in page order, with next/previous (arrow keys too; Escape closes).
   Rise-in (v6.53; own code since v6.56): each photo starts hidden 40 px low and rises in as it comes into view. Positions are read
   live on every scroll / resize / photo load instead of from ScrollTrigger's saved trigger points, which went stale as photos
   loaded and changed height (coming back to the page on a slow connection left photos above the screen hidden). Photos already
   scrolled past just appear.
   First screenful (v6.62): every photo's size is in gallery.json (w, h), so each tile has its real shape from the first frame and
   the masonry never reshuffles as photos load. On arrival, every photo visible anywhere on the screen rises in together (one
   staggered batch, down to the very bottom edge); the photos below then rise in as you scroll. */
export default function GalleryView({ courts }: { courts: CourtPhotoSet[] }) {
  const [lb, setLb] = useState<number | null>(null);
  // Venue, Courts, In Play (v7.36)
  const sections = useMemo(() => [GALLERY_SECTIONS[0], courtsSection(courts), ...GALLERY_SECTIONS.slice(1)], [courts]);
  const tabs = useMemo(() => sections.map((s) => ({ id: s.key, label: s.tab })), [sections]);
  const all = useMemo(() => sections.flatMap(sectionTiles), [sections]); // lightbox order: page order
  const idx = useMemo(() => new Map(all.map((t, i) => [t.key, i])), [all]);
  const n = all.length;
  const grid = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = grid.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>(".gal-col > button, .gal-court-row > button")); // the photo tiles, inside their columns (v7.34)
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Whether a photo has risen in is kept on the photo itself (data-up), not in this effect: arriving from another page, Next can
    // mount the gallery, tear it down and mount it again a moment later (v6.56 fix). Keeping it here meant the second mount hid
    // the photos all over again, and the teardown in between snapped them visible with no animation.
    const up = (b: HTMLElement) => b.dataset.up === "1";
    if (still) items.forEach((b) => { b.dataset.up = "1"; });
    else gsap.set(items.filter((b) => !up(b)), { autoAlpha: 0, y: 40 });
    let raf = 0, watching = false, first = true;
    const check = () => {
      raf = 0;
      // Coming from another page the gallery can be in the page before it is laid out (hidden, every photo at 0,0) and before
      // the page has scrolled back to the top, so a photo would look "on screen" or "already scrolled past" when it is neither,
      // and every photo was marked shown at once with no animation (v6.58). Only look once the grid really has a size.
      if (!watching || !el.offsetParent || el.getBoundingClientRect().height === 0) return;
      // the first look takes the whole screen (everything you can see rises in together); after that, the 88% line
      const line = window.innerHeight * (first ? 1 : LINE);
      first = false;
      const past: HTMLElement[] = [], now: { el: HTMLElement; top: number; left: number }[] = [];
      for (const it of items) {
        if (up(it)) continue;
        const r = it.getBoundingClientRect();
        if (r.bottom < 0) past.push(it);
        else if (r.top < line) now.push({ el: it, top: Math.round(r.top / 40), left: r.left });
      }
      past.forEach((x) => { x.dataset.up = "1"; });
      if (past.length) gsap.set(past, DONE);
      if (now.length) {
        now.sort((a, b) => a.top - b.top || a.left - b.left); // reading order on screen, not the masonry's column order
        now.forEach((x) => { x.el.dataset.up = "1"; });
        // 0.15 s apart, but a big batch (jumping far down) is squeezed into 0.6 s so the last ones don't wait seconds
        gsap.to(now.map((x) => x.el), { autoAlpha: 1, y: 0, duration: 0.8, stagger: Math.min(0.15, 0.6 / now.length), ease: "expo.out", ...DONE });
      }
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(check); };
    // Downloads (v6.63): the gallery starts each photo itself when it comes within 600 px of the screen, instead of relying on
    // loading="lazy". Arriving from another page, React builds the new page's photos before putting them in the page, and Chrome
    // then downloaded all 157 at once and ignored "lazy". The photos are rendered with no src (data-src) and get one here.
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const img = e.target as HTMLImageElement;
      if (img.dataset.src && !img.getAttribute("src")) img.src = img.dataset.src;
      io.unobserve(img);
    }), { rootMargin: "600px 0px" });
    items.forEach((b) => { const img = b.querySelector("img"); if (img && !img.getAttribute("src")) io.observe(img); });
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    // start two frames after the splash has gone (straight away when there is none): the router scrolls the new page to the top
    // after this runs, and the first look must see the page where it will actually be
    let startRaf = 0;
    const stop = afterSplash(() => { startRaf = requestAnimationFrame(() => { startRaf = requestAnimationFrame(() => { watching = true; check(); }); }); });
    check();
    return () => {
      stop(); io.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(startRaf);
      window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue);
      // rises already started keep playing (the photos stay in the page through a remount; on a real exit they go with it), and
      // photos not yet risen stay hidden for the next mount to bring up
    };
  }, []);

  useEffect(() => {
    if (lb === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLb(null);
      if (e.key === "ArrowRight") setLb((i) => ((i ?? 0) + 1) % n);
      if (e.key === "ArrowLeft") setLb((i) => ((i ?? 0) - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lb, n]);

  const p = lb !== null ? all[lb] : null;
  const tile = (t: GalleryTile, alt: string) => {
    const i = idx.get(t.key) ?? 0;
    return (
      // the tile itself carries the photo's shape (v6.69): an <img> with no src yet doesn't reliably keep it (it rendered too short
      // until its photo arrived, so the first look saw the wrong photos on screen)
      <button key={t.key} onClick={() => setLb(i)} aria-label={`Open photo ${i + 1} of ${n}`} style={{ aspectRatio: `${t.w} / ${t.h}` }}>
        {/* no src until the photo nears the screen (v6.63, set by the effect above) */}
        <img decoding="async" referrerPolicy="no-referrer" width={t.w} height={t.h} data-src={t.src} alt={`${alt} ${i + 1}`} />
      </button>
    );
  };
  return (
    <>
      <section className="wrap gal-page" ref={grid} aria-label="Photos">
        <PeTabs tabs={tabs} />
        {sections.map((sec) => (
          <div className="gal-part" key={sec.key}>
            <SecHead id={sec.key} eyebrow={sec.eyebrow} title={sec.title} />
            {sec.groups ? (
              // Courts (v7.36): one row of square photos per court, the court's name above it
              sec.groups.map((g) => (
                // frosted frame with a tab on the left for the name pill (v7.43, CourtFrame)
                <CourtFrame key={g.name} pill={<p className="eyebrow">{g.name}</p>}>
                  <div className="gal-court-row">{g.tiles.map((t) => tile(t, `${g.name} photo`))}</div>
                </CourtFrame>
              ))
            ) : (
              // frosted frame that hugs the block's outer shape, no pill (v7.46)
              <PhotoFrame>
                <div className="gal-all">
                  {[0, 2].map((first) => (
                    <div className="gal-pair" key={first}>
                      {(sec.cols ?? []).slice(first, first + 2).map((col, k) => (
                        <div className="gal-col" key={k}>{col.map((t) => tile(t, "Smash Corner photo"))}</div>
                      ))}
                    </div>
                  ))}
                </div>
              </PhotoFrame>
            )}
          </div>
        ))}
      </section>
      {p && lb !== null ? (
        <div className="overlay" role="dialog" aria-modal="true" aria-label={`Photo ${lb + 1} of ${n}`} onClick={(e) => e.target === e.currentTarget && setLb(null)}>
          <div className="lb">
            <img className="lb-img" key={p.key} src={p.full} alt={`Gallery photo ${lb + 1}`} referrerPolicy="no-referrer" />
            <div className="lb-bar">
              <span>{lb + 1} of {n}</span>
              <div className="row">
                <button className="btn btn-ghost btn-sm" onClick={() => setLb((lb - 1 + n) % n)}><Arrow dir="l" /> Previous</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setLb((lb + 1) % n)}>Next <Arrow /></button>
                <button className="x" aria-label="Close" onClick={() => setLb(null)}>×</button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
