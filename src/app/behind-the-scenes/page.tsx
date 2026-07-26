import { PageHero } from "@/components/PageHero";
import { GalleryGrid } from "@/components/GalleryGrid";
import { BTS_GALLERY } from "@/lib/data/seed";

export default function BehindTheScenesPage() {
  return (
    <>
      <PageHero
        eyebrow="Process"
        title="Behind the Scenes"
        description="Workshops, critiques, exhibition setups, and field days — the making of IVAF."
      />
      <section className="py-16 bg-black">
        <div className="container mx-auto px-6">
          <GalleryGrid items={BTS_GALLERY} />
        </div>
      </section>
    </>
  );
}
