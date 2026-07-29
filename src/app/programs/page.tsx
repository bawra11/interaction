import {
  CoursesListSection,
  SessionsListSection,
  ToursListSection,
} from "@/components/LearnSections";
import { ExhibitionsListSection } from "@/components/EventsCatalog";
import { PAGE_COPY } from "@/lib/content";
import { listContentPrograms } from "@/lib/content-store";

export default async function ProgramsPage() {
  const { programs: copy } = PAGE_COPY;
  const programs = await listContentPrograms();

  return (
    <>
      <section className="pt-32 pb-12 bg-black border-b border-zinc-900 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[420px] h-[420px] pointer-events-none opacity-20 hidden md:block">
          <div className="absolute top-0 right-0 w-full h-full border-[32px] border-zinc-800 rounded-full translate-x-1/3 -translate-y-1/3" />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-3 uppercase">
            {copy.eyebrow}
          </span>
          <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-wide text-white leading-tight max-w-4xl">
            {copy.title}
          </h1>
          <p className="text-zinc-400 mt-6 max-w-2xl leading-relaxed">{copy.pageBody}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#courses"
              className="text-xs uppercase tracking-widest text-zinc-300 hover:text-white border border-zinc-700 px-4 py-2 rounded-md"
            >
              {copy.navCourses}
            </a>
            <a
              href="#sessions"
              className="text-xs uppercase tracking-widest text-zinc-400 hover:text-white border border-zinc-800 px-4 py-2 rounded-md"
            >
              {copy.navSessions}
            </a>
            <a
              href="#tours"
              className="text-xs uppercase tracking-widest text-zinc-400 hover:text-white border border-zinc-800 px-4 py-2 rounded-md"
            >
              {copy.navTours}
            </a>
            <a
              href="#exhibitions"
              className="text-xs uppercase tracking-widest text-zinc-400 hover:text-white border border-zinc-800 px-4 py-2 rounded-md"
            >
              {copy.navExhibitions}
            </a>
          </div>
        </div>
      </section>
      <CoursesListSection programs={programs} />
      <SessionsListSection programs={programs} />
      <ToursListSection programs={programs} />
      <ExhibitionsListSection programs={programs} />
    </>
  );
}
