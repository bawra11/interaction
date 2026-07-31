import { PageHero } from "@/components/PageHero";
import { GalleryGrid } from "@/components/GalleryGrid";
import { PAGE_COPY } from "@/lib/content";
import { getBehindTheScenesGallery } from "@/lib/content-store";
import { hasPlacement } from "@/lib/types";

export default async function BehindTheScenesPage() {
  const { behindTheScenes } = PAGE_COPY;
  const items = (await getBehindTheScenesGallery()).filter((item) =>
    hasPlacement(item, "behind_the_scenes"),
  );

  return (
    <>
      <PageHero
        eyebrow={behindTheScenes.eyebrow}
        eyebrowHref="/gallery"
        title={behindTheScenes.title}
        description={behindTheScenes.description}
      />
      <section className="py-16 bg-black">
        <div className="container mx-auto px-6">
          <GalleryGrid items={items} />
        </div>
      </section>
    </>
  );
}
