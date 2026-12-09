import type { Metadata } from "next";
import GalleryView from "@/components/site/GalleryView";
import { PageTop } from "@/components/ui";
import { courtPhotos } from "@/lib/courtPhotos";
import { GALLERY_COURTS } from "@/lib/gallery";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photos of the Smash Corner pickleball and tennis courts, bathrooms and amenities.",
  alternates: { canonical: "/gallery" },
};

export default function GalleryPage() {
  return (
    <>
      <PageTop eyebrow="Gallery" title="Around the court" lead="Where the game comes to life." />
      {/* each court's current photos, the same files as the court cards (v7.36) */}
      <GalleryView courts={GALLERY_COURTS.map((c) => ({ name: c.name, photos: courtPhotos(c.id).filter((x): x is string => !!x) }))} />
    </>
  );
}
