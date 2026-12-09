import data from "@/data/gallery.json";

/* Gallery photos (spec §3, v6.52): one list, no sections. The photos live in the client's public Google Drive folder
   (`source` in src/data/gallery.json); each entry is a Drive file id plus the photo's pixel size
   (w, h; only the shape matters), so the masonry is laid out before any photo loads (v6.62). To add a photo, add its id, file
   and size to the JSON. */
export type GalleryPhoto = { id: string; file: string; w: number; h: number };
export const GALLERY_SOURCE = data.source;
export const GALLERY: GalleryPhoto[] = data.photos;

/* Gallery page (v7.34): only 8 photos, in 4 columns of 2 that end flush (a perfect rectangle). Every column holds 1 tall (2:3) and
   1 wide (3:2) photo, so all columns are exactly the same height at any width; the tall one alternates top / bottom so it still
   reads as masonry. On phones columns 1+2 and 3+4 stack into 2 columns of 4 (still equal). They are the first 4 tall and first 4
   wide photos in gallery.json (which keeps the full list), so the Home teaser's first 4 are among them. To swap one, swap it for a
   photo of the same shape or the columns stop lining up. */
const tall = GALLERY.filter((p) => p.h > p.w), wide = GALLERY.filter((p) => p.w > p.h);
export const GALLERY_COLS: GalleryPhoto[][] = [
  [tall[0], wide[0]],
  [wide[1], tall[1]],
  [wide[2], tall[2]],
  [tall[3], wide[3]],
];
/** the 8 Gallery page photos in lightbox order (column by column) */
export const GALLERY_PAGE: GalleryPhoto[] = GALLERY_COLS.flat();

/** image URL for a Drive file at a given width (Google serves a resized JPEG) */
export const driveImg = (id: string, w: number) => `https://lh3.googleusercontent.com/d/${id}=w${w}`;

/* Gallery page sections (v7.35): "Inside Smash Corner" (the venue: reception, stairs, wall signs, lounge corridor) sits at the top,
   then "On the court" (the 8 court photos above), with sticky Venue / In Play jump tabs like Programs & Events (`tab` = its label). Each section is 4 columns; on phones columns 1+2 and 3+4 stack into 2. A tile is
   one photo: `src` for the grid, `full` for the lightbox, w/h its pixel size (only the shape matters). The venue photos are files
   in public/images/gallery/facility/ (7 photos of mixed shapes, so that section's columns don't end flush). */
export type GalleryTile = { key: string; src: string; full: string; w: number; h: number };
// key is also the section's #id. A section has either `cols` (4-column masonry) or `groups` (one titled row of photos per court, v7.36)
export type GallerySection = { key: string; tab: string; eyebrow: string; title: string; cols?: GalleryTile[][]; groups?: { name: string; tiles: GalleryTile[] }[] };
const fac = (n: number, w: number, h: number): GalleryTile => {
  const src = `/images/gallery/facility/facility-${n}.webp`;
  return { key: `facility-${n}`, src, full: src, w, h };
};
const drive = (p: GalleryPhoto): GalleryTile => ({ key: p.id, src: driveImg(p.id, 800), full: driveImg(p.id, 2000), w: p.w, h: p.h });
/* Courts section (v7.36): the court cards' own photos (public/images/courts/photos/<court id>-<1-3>.*, found by courtPhotos() on the
   server, so a new or replaced court photo shows here too). They are large PNGs, so the grid and lightbox get resized copies from
   Next's image optimizer. Shown as squares (a photo of another shape is trimmed to fit, centred). */
export const GALLERY_COURTS = [
  { id: "t1", name: "Tennis Court" },
  { id: "p1", name: "Pickleball Court 1" },
  { id: "p2", name: "Pickleball Court 2" },
];
export type CourtPhotoSet = { name: string; photos: string[] };
const optimized = (src: string, w: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
export function courtsSection(sets: CourtPhotoSet[]): GallerySection {
  return {
    key: "gal-courts", tab: "Courts", eyebrow: "The Courts", title: "Three courts, up close",
    groups: sets.filter((c) => c.photos.length).map((c) => ({
      name: c.name,
      tiles: c.photos.map((src, n) => ({ key: `court-${c.name}-${n}`, src: optimized(src, 828), full: optimized(src, 1920), w: 1, h: 1 })),
    })),
  };
}
/** every tile of a section in page order (masonry: column by column; courts: court by court) */
export const sectionTiles = (s: GallerySection) => s.cols ? s.cols.flat() : (s.groups ?? []).flatMap((g) => g.tiles);

export const GALLERY_SECTIONS: GallerySection[] = [
  {
    key: "gal-venue", tab: "Venue", eyebrow: "The Venue", title: "Inside Smash Corner",
    // 1 reception, 2 yellow stairs, 3 "It all starts with a ball", 4 "Life's a court, Play it.", 5 lounge corridor, 6-7 wayfinding signs
    cols: [[fac(6, 900, 1600)], [fac(1, 592, 450), fac(4, 1200, 1600)], [fac(7, 900, 1600)], [fac(2, 1600, 1200), fac(5, 1600, 1066), fac(3, 1600, 1200)]],
  },
  { key: "gal-play", tab: "In Play", eyebrow: "In Play", title: "On the court", cols: GALLERY_COLS.map((c) => c.map(drive)) },
];
