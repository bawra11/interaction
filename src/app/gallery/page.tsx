import Link from "next/link";
import { GalleryGrid } from "@/components/GalleryGrid";
import { PAGE_COPY } from "@/lib/content";
import { getPublishedMemberGallery } from "@/lib/content-store";

export default async function GalleryPage() {
  const { gallery } = PAGE_COPY;
  const items = await getPublishedMemberGallery();

  return (
    <section className="pt-32 pb-24 bg-black relative min-h-screen">
      <div className="container mx-auto px-6 mb-12">
        <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">
          {gallery.eyebrow}
        </span>
        <h1 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight">
          {gallery.title}
        </h1>
        <p className="text-zinc-400 mt-4 max-w-2xl">{gallery.body}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/behind-the-scenes"
            className="text-xs uppercase tracking-widest text-zinc-400 hover:text-white border border-zinc-800 px-4 py-2 rounded-md"
          >
            {gallery.behindTheScenesLink}
          </Link>
          <Link
            href="/members"
            className="text-xs uppercase tracking-widest text-zinc-400 hover:text-white border border-zinc-800 px-4 py-2 rounded-md"
          >
            {gallery.membersLink}
          </Link>
        </div>
      </div>
      <div className="container mx-auto px-6">
        {items.length === 0 ? (
          <p className="text-center text-zinc-500">No photographs yet.</p>
        ) : (
          <GalleryGrid items={items} />
        )}
      </div>
    </section>
  );
}
