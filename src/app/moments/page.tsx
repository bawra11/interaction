import { PageHero } from "@/components/PageHero";
import { GalleryGrid } from "@/components/GalleryGrid";
import { PAGE_COPY } from "@/lib/content";
import { getBehindTheScenesGallery } from "@/lib/content-store";
import { hasPlacement } from "@/lib/types";

export default async function MomentsPage() {
  const { moments } = PAGE_COPY;
  const items = (await getBehindTheScenesGallery()).filter((item) =>
    hasPlacement(item, "behind_the_scenes"),
  );

  return (
    <>
      <PageHero
        eyebrow={moments.eyebrow}
        eyebrowHref="/journal"
        title={moments.title}
        description={moments.description}
      />
      <section className="py-16 bg-page">
        <div className="container mx-auto px-6">
          <GalleryGrid items={items} />
        </div>
      </section>
    </>
  );
}
