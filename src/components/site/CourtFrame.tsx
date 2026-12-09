"use client";
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { roundedPath, type Pt } from "@/lib/framePath";

/* Gallery frosted-glass frames (spec §3). The outline is measured in the browser and drawn as one SVG path: the same path clips
   the glass layer (::before, via --edge) and is stroked by the <svg> for the thin light border. Until it is measured (first
   paint) a frame is a plain rounded rectangle.
   - CourtFrame (v7.43): the top steps down. On the left it rises into a tab that holds the court name pill; right of the pill it
     curves inward and drops to one padding above the photos, like a folder tab.
   - PhotoFrame (v7.46): no pill; the frame hugs the outer shape of a masonry block, one padding around it. Where the columns end at
     different heights (Venue) the bottom edge steps with them; where they end flush (In Play) it is a rounded rectangle. */
const R = 18; // outer corner radius (16 on phones: --frame-r in the CSS)
const RC = 12; // inner (concave) corners

function useEdge(measure: (el: HTMLDivElement, pad: number) => Pt[] | null, watch: string) {
  const box = useRef<HTMLDivElement>(null);
  const [d, setD] = useState<string | null>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const run = () => {
      const cs = getComputedStyle(el), pad = parseFloat(cs.paddingLeft) || 0, r = parseFloat(cs.getPropertyValue("--frame-r")) || R;
      const pts = measure(el, pad);
      if (pts) setD(roundedPath(pts, r, RC));
    };
    run();
    const ro = new ResizeObserver(run); // the frame resizes, or a measured part does (e.g. the pill once its font has loaded)
    ro.observe(el);
    el.querySelectorAll(watch).forEach((x) => ro.observe(x));
    return () => ro.disconnect();
  }, [measure, watch]);
  return { box, d };
}

function Frame({ className, box, d, children }: { className: string; box: React.RefObject<HTMLDivElement | null>; d: string | null; children: ReactNode }) {
  return (
    <div className={className + " glass-frame" + (d ? " shaped" : "")} ref={box} style={d ? ({ "--edge": `path("${d}")` } as CSSProperties) : undefined}>
      <svg className="glass-edge" aria-hidden="true" focusable="false">{d ? <path d={d} /> : null}</svg>
      {children}
    </div>
  );
}

const courtShape = (el: HTMLDivElement, pad: number): Pt[] | null => {
  const tag = el.querySelector<HTMLElement>(".eyebrow"), row = el.querySelector<HTMLElement>(".gal-court-row");
  if (!tag || !row) return null;
  const w = el.offsetWidth, h = el.offsetHeight, tr = tag.offsetLeft + tag.offsetWidth + pad, sy = row.offsetTop - pad;
  return [[0, 0], [tr, 0], [tr, sy], [w, sy], [w, h], [0, h]];
};

export default function CourtFrame({ pill, children }: { pill: ReactNode; children: ReactNode }) {
  const { box, d } = useEdge(courtShape, ".eyebrow");
  return <Frame className="gal-court" box={box} d={d}>{pill}{children}</Frame>;
}

const photoShape = (el: HTMLDivElement, pad: number): Pt[] | null => {
  const base = el.getBoundingClientRect();
  // columns as seen on screen: on phones a pair of columns stacks, so merge columns that share the same left edge
  const cols = new Map<number, { l: number; r: number; t: number; b: number }>();
  el.querySelectorAll<HTMLElement>(".gal-col").forEach((c) => {
    const q = c.getBoundingClientRect();
    if (!q.height) return;
    const key = Math.round(q.left - base.left);
    const cur = cols.get(key);
    const v = { l: q.left - base.left, r: q.right - base.left, t: q.top - base.top, b: q.bottom - base.top };
    cols.set(key, cur ? { l: cur.l, r: Math.max(cur.r, v.r), t: Math.min(cur.t, v.t), b: Math.max(cur.b, v.b) } : v);
  });
  const list = [...cols.values()].sort((a, b) => a.l - b.l);
  if (!list.length) return null;
  const top = Math.min(...list.map((c) => c.t)) - pad, L = list[0].l - pad, Rt = list[list.length - 1].r + pad;
  const pts: Pt[] = [[L, top], [Rt, top]];
  // down the right side, then right to left along each column's bottom, stepping halfway across the gap between columns
  for (let i = list.length - 1; i >= 0; i--) {
    const b = list[i].b + pad;
    pts.push([i === list.length - 1 ? Rt : (list[i].r + list[i + 1].l) / 2, b]);
    pts.push([i === 0 ? L : (list[i - 1].r + list[i].l) / 2, b]);
  }
  return pts;
};

export function PhotoFrame({ children }: { children: ReactNode }) {
  const { box, d } = useEdge(photoShape, ".gal-col");
  return <Frame className="gal-frame" box={box} d={d}>{children}</Frame>;
}
