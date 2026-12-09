import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import GalleryPreload from "@/components/site/GalleryPreload";
import RoutePreload from "@/components/site/RoutePreload";
import { GALLERY_SECTIONS } from "@/lib/gallery";

// every Gallery page photo (venue + courts, v7.35), fetched in the background on the first page opened (v6.69; was the first 20
// until v7.34); same size as the grid's
const PRELOAD = GALLERY_SECTIONS.flatMap((s) => (s.cols ?? []).flat().map((g) => g.src));

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <GalleryPreload urls={PRELOAD} />
      <RoutePreload />
    </>
  );
}
