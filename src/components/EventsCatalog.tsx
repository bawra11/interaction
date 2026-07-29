"use client";

import { ArrowRight } from "lucide-react";
import type { Program } from "@/lib/types";
import { PAGE_COPY } from "@/lib/content";
import { useFormModals } from "@/components/FormModalsProvider";
import { Photo } from "@/components/Photo";

export function EventCard({ program }: { program: Program }) {
  const { openProgramDetail } = useFormModals();

  return (
    <article className="group border border-zinc-900 rounded-2xl overflow-hidden bg-zinc-950/40">
      <button
        type="button"
        onClick={() => openProgramDetail(program)}
        className="w-full bg-zinc-900 flex items-center justify-center min-h-48 text-left grayscale group-hover:grayscale-0 transition-all duration-500"
      >
        <Photo src={program.image_url} alt={program.title} natural className="w-full max-h-72" />
      </button>
      <div className="p-6">
        <p className="text-xs uppercase tracking-widest text-zinc-500 mb-2">
          {[program.location, program.price_inr === 0 ? "Free" : `₹${program.price_inr.toLocaleString("en-IN")}`]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <h3 className="text-2xl font-bold mb-3">{program.title}</h3>
        <p className="text-zinc-400 text-sm mb-6">{program.description}</p>
        <div className="flex flex-wrap gap-4 items-center">
          <button
            type="button"
            onClick={() => openProgramDetail(program)}
            className="inline-flex items-center text-sm font-bold uppercase tracking-widest text-white hover:underline"
          >
            {program.price_inr === 0 ? "Register free" : "Register"}{" "}
            <ArrowRight className="ml-2 w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => openProgramDetail(program)}
            className="text-xs uppercase tracking-widest text-zinc-500 hover:text-white"
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}

export function ExhibitionsListSection({ programs }: { programs: Program[] }) {
  const { events } = PAGE_COPY;
  const exhibitions = programs.filter(
    (p) => p.kind === "event" && p.active && p.event_category === "exhibition",
  );

  return (
    <section id="exhibitions" className="py-16 bg-black">
      <div className="container mx-auto px-6 mb-10">
        <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">
          {events.exhibitions.eyebrow}
        </span>
        <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-wide text-white leading-tight">
          {events.exhibitions.title}
        </h2>
        <p className="text-zinc-400 mt-4 max-w-2xl">{events.exhibitions.body}</p>
      </div>
      <div className="container mx-auto px-6 grid md:grid-cols-2 gap-8">
        {exhibitions.length === 0 ? (
          <p className="text-zinc-600">No exhibitions listed yet.</p>
        ) : (
          exhibitions.map((program) => <EventCard key={program.id} program={program} />)
        )}
      </div>
    </section>
  );
}

/** @deprecated Prefer Programs page sections; kept for any legacy imports. */
export function EventsCatalog({ programs }: { programs: Program[] }) {
  return <ExhibitionsListSection programs={programs} />;
}
