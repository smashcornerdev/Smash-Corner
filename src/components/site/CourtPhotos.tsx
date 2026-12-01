"use client";
import { useRef, useState } from "react";
import { Arrow, Ph, courtArt, type Tone } from "@/components/art";
import { arrowNudge, photoSwap } from "@/lib/gsap/photoSwap";

/* Court card photo carousel (v7.10): one photo at a time with ‹ › arrows (wrapping round), dots showing which one, and
   swipe on touch screens. Slots without a photo file show the placeholder art (src/lib/courtPhotos.ts finds the files).
   Changing photo animates (v7.11, lib/gsap/photoSwap.ts): the new one pushes in from the side being moved toward. */
export function CourtPhotos({ photos, type, tone, name }: { photos: (string | null)[]; type: string; tone: Tone; name: string }) {
  const [cur, setCur] = useState(0);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const touchX = useRef<number | null>(null);
  const n = photos.length;

  const go = (d: number, btn?: HTMLElement) => {
    const next = (cur + d + n) % n;
    const from = slides.current[cur], to = slides.current[next];
    if (from && to) photoSwap(from, to, d); // runs before the class swap below, so the old photo stays visible while it leaves
    if (btn?.firstElementChild) arrowNudge(btn.firstElementChild, d);
    setCur(next);
  };

  return (
    <div className="cphotos" role="group" aria-roledescription="carousel" aria-label={`${name} photos`}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}>
      {photos.map((src, i) => (
        <div className={"cphotos-slide" + (i === cur ? " on" : "")} key={i} ref={(el) => { slides.current[i] = el; }}
          aria-hidden={i !== cur} role="group" aria-roledescription="slide" aria-label={`Photo ${i + 1} of ${n}`}>
          {src
            ? <div className="ph cphotos-img"><img src={src} alt={`${name}, photo ${i + 1}`} loading="lazy" decoding="async" /></div>
            : <Ph kind={courtArt(type)} tone={tone} label={`${name}, photo ${i + 1} (placeholder)`} />}
        </div>
      ))}
      {n > 1 && (
        <>
          <button type="button" className="cphotos-nav prev" onClick={(e) => go(-1, e.currentTarget)} aria-label="Previous photo"><span><Arrow dir="l" /></span></button>
          <button type="button" className="cphotos-nav next" onClick={(e) => go(1, e.currentTarget)} aria-label="Next photo"><span><Arrow /></span></button>
          <div className="cphotos-dots" aria-hidden="true">
            {photos.map((_, i) => <span key={i} className={i === cur ? "on" : undefined} />)}
          </div>
        </>
      )}
    </div>
  );
}
