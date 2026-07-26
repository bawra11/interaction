import { PageHero } from "@/components/PageHero";
import { GalleryGrid } from "@/components/GalleryGrid";
import { MEMBERS_GALLERY } from "@/lib/data/seed";

export default function MembersGalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="Community"
        title="Members Gallery"
        description="A curated selection of work from IVAF members. Tap any photograph for fullscreen viewing."
      />
      <section className="py-16 bg-black">
        <div className="container mx-auto px-6">
          <GalleryGrid items={MEMBERS_GALLERY} />
        </div>
      </section>
    </>
  );
}
