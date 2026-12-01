import fs from "node:fs";
import path from "node:path";

/* Court photos for the court cards (v7.10). Each court has PHOTO_COUNT slots; drop a file into public/images/courts/photos
   named <court id>-<slot>.<ext>, e.g. t1-1.jpg, t1-2.jpg, t1-3.jpg, p1-1.png … (court ids: t1, p1, p2). Any of EXTS works.
   A slot with no file shows the "Photo placeholder". Checked on the server, so a missing photo never causes a broken image.
   In dev a new file shows on the next page load; on the live site it shows after the next deploy. */
export const PHOTO_COUNT = 3;
const EXTS = ["jpg", "jpeg", "png", "webp", "avif"];
const DIR = path.join(process.cwd(), "public", "images", "courts", "photos");

/** the photo URL for each slot of a court, or null when no file has been added yet */
export function courtPhotos(id: string): (string | null)[] {
  return Array.from({ length: PHOTO_COUNT }, (_, n) => {
    for (const ext of EXTS) {
      const file = `${id}-${n + 1}.${ext}`;
      if (fs.existsSync(path.join(DIR, file))) return `/images/courts/photos/${file}`;
    }
    return null;
  });
}
