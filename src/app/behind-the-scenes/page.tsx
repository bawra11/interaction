import { PageHero } from "@/components/PageHero";
import { GalleryGrid } from "@/components/GalleryGrid";
import { PAGE_COPY } from "@/lib/content";
import { BTS_GALLERY } from "@/lib/data/seed";

export default function BehindTheScenesPage() {
  const { behindTheScenes } = PAGE_COPY;

  return (
    <>
      <PageHero
        eyebrow={behindTheScenes.eyebrow}
        title={behindTheScenes.title}
        description={behindTheScenes.description}
      />
      <section className="py-16 bg-black">
        <div className="container mx-auto px-6">
          <GalleryGrid items={BTS_GALLERY} />
        </div>
      </section>
    </>
  );
}
