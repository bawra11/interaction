import { GalleryGrid } from "@/components/GalleryGrid";
import { PAGE_COPY } from "@/lib/content";
import { getPublishedMemberGallery } from "@/lib/content-store";
import { hasPlacement } from "@/lib/types";

export default async function JournalPage() {
  const { journal } = PAGE_COPY;
  const items = (await getPublishedMemberGallery()).filter((item) => hasPlacement(item, "gallery"));

  return (
    <section className="pt-32 pb-24 bg-page relative min-h-screen">
      <div className="container mx-auto px-6 mb-12">
        <span className="block text-xs font-bold tracking-[0.2em] text-[var(--brand-green-bright)] mb-2 uppercase">
          {journal.eyebrow}
        </span>
        <h1 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight font-[family-name:var(--font-display)]">
          {journal.title}
        </h1>
        <p className="text-zinc-400 mt-4 max-w-2xl">{journal.body}</p>
      </div>
      <div className="container mx-auto px-6">
        {items.length === 0 ? (
          <p className="text-center text-zinc-500">No journal stories yet.</p>
        ) : (
          <GalleryGrid items={items} />
        )}
      </div>
    </section>
  );
}
