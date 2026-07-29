import { PageHero } from "@/components/PageHero";
import { DistinguishedGrid } from "@/components/DistinguishedGrid";
import { PAGE_COPY } from "@/lib/content";
import { listApplications } from "@/lib/store";
import { listContentDistinctionTypes } from "@/lib/content-store";

export default async function DistinguishedPage() {
  const apps = await listApplications();
  const verified = apps.filter((a) => a.status === "certified");
  const distinctionTypes = await listContentDistinctionTypes();
  const { distinguished } = PAGE_COPY;

  return (
    <>
      <PageHero
        eyebrow={distinguished.eyebrow}
        title={distinguished.title}
        description={distinguished.description}
      />
      <section className="py-16 bg-black">
        {verified.length === 0 ? (
          <p className="text-center text-zinc-500">{distinguished.empty}</p>
        ) : (
          <DistinguishedGrid applications={verified} distinctionTypes={distinctionTypes} />
        )}
      </section>
    </>
  );
}
