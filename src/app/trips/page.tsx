import {
  CoursesListSection,
  SessionsListSection,
  ToursListSection,
  CoastalListSection,
} from "@/components/LearnSections";
import { ExhibitionsListSection } from "@/components/EventsCatalog";
import { TripHashAliases } from "@/components/TripHashAliases";
import { PAGE_COPY } from "@/lib/content";
import { listContentPrograms } from "@/lib/content-store";

export default async function TripsPage() {
  const { trips: copy } = PAGE_COPY;
  const programs = await listContentPrograms();

  return (
    <>
      <TripHashAliases />
      <section className="pt-32 pb-20 md:pb-24 bg-page relative overflow-hidden trips-intro">
        <div className="absolute inset-x-0 bottom-0 h-48 md:h-64 pointer-events-none trips-intro-fade" aria-hidden />
        <div
          className="absolute -bottom-10 -left-24 w-[640px] h-[380px] pointer-events-none opacity-55 hidden md:block"
          aria-hidden
          style={{
            background:
              "radial-gradient(ellipse at 40% 60%, color-mix(in srgb, var(--trip-peaks-bg) 55%, #6a9aaa), transparent 72%)",
          }}
        />
        <div className="absolute top-0 right-0 w-[420px] h-[420px] pointer-events-none opacity-25 hidden md:block">
          <div
            className="absolute top-0 right-0 w-full h-full translate-x-1/3 -translate-y-1/3"
            style={{
              background:
                "radial-gradient(circle at center, color-mix(in srgb, var(--brand-green) 35%, transparent), transparent 70%)",
            }}
          />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <span className="block text-xs font-bold tracking-[0.2em] text-[var(--brand-green-bright)] mb-3 uppercase">
            {copy.eyebrow}
          </span>
          <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-wide text-white leading-tight max-w-4xl font-[family-name:var(--font-display)]">
            {copy.title}
          </h1>
          <p className="text-zinc-400 mt-6 max-w-2xl leading-relaxed">{copy.pageBody}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {(
              [
                ["#peaks", copy.navPeaks, "peaks"],
                ["#sky", copy.navSky, "sky"],
                ["#highs", copy.navHighs, "highs"],
                ["#emerald", copy.navEmerald, "emerald"],
                ["#coastal", copy.navCoastal, "coastal"],
              ] as const
            ).map(([href, label, theme]) => (
              <a
                key={href}
                href={href}
                className={`trip-chip trip-chip--${theme} text-xs uppercase tracking-widest px-4 py-2`}
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </section>
      <CoursesListSection programs={programs} />
      <SessionsListSection programs={programs} />
      <ToursListSection programs={programs} />
      <ExhibitionsListSection programs={programs} />
      <CoastalListSection programs={programs} />
    </>
  );
}
