/* Outline for the Gallery's frosted-glass frames (spec §3, v7.43 / v7.46): an SVG path through the corners of a shape made only of
   horizontal and vertical edges, listed clockwise, with every corner rounded. Outer (convex) corners use `r`, inner (concave)
   ones `rc`; a corner never takes more than half of either edge next to it, so short steps still come out clean. */
export type Pt = [number, number];

export function roundedPath(pts: Pt[], r: number, rc: number): string {
  // drop repeated points and points in the middle of a straight edge
  const p: Pt[] = [];
  for (const q of pts) {
    const last = p[p.length - 1];
    if (last && Math.abs(last[0] - q[0]) < 0.5 && Math.abs(last[1] - q[1]) < 0.5) continue;
    p.push(q);
  }
  for (let changed = true; changed && p.length > 3; ) {
    changed = false;
    for (let i = 0; i < p.length; i++) {
      const a = p[(i - 1 + p.length) % p.length], b = p[i], c = p[(i + 1) % p.length];
      if ((Math.abs(a[0] - b[0]) < 0.5 && Math.abs(b[0] - c[0]) < 0.5) || (Math.abs(a[1] - b[1]) < 0.5 && Math.abs(b[1] - c[1]) < 0.5)) {
        p.splice(i, 1); changed = true; break;
      }
    }
  }
  const n = p.length, f = (v: number) => Math.round(v * 10) / 10;
  const len = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n];
    const l1 = len(a, b), l2 = len(b, c);
    const u1: Pt = [(b[0] - a[0]) / l1, (b[1] - a[1]) / l1], u2: Pt = [(c[0] - b[0]) / l2, (c[1] - b[1]) / l2];
    const convex = u1[0] * u2[1] - u1[1] * u2[0] > 0; // clockwise in screen coordinates (y down)
    const k = Math.max(0, Math.min(convex ? r : rc, l1 / 2, l2 / 2));
    const s: Pt = [b[0] - u1[0] * k, b[1] - u1[1] * k], e: Pt = [b[0] + u2[0] * k, b[1] + u2[1] * k];
    d += (i === 0 ? `M${f(s[0])},${f(s[1])}` : ` L${f(s[0])},${f(s[1])}`) + (k > 0 ? ` A${f(k)},${f(k)} 0 0 ${convex ? 1 : 0} ${f(e[0])},${f(e[1])}` : "");
  }
  return d + " Z";
}
