"use client";

import { ArrowRight } from "lucide-react";
import type { Program } from "@/lib/types";
import { useFormModals } from "@/components/FormModalsProvider";
import { Photo } from "@/components/Photo";
import { EventCard } from "@/components/EventsCatalog";
import { TripSectionShell } from "@/components/TripSection";

function ProgramRow({ program, index }: { program: Program; index: number }) {
  const { openProgramDetail } = useFormModals();

  return (
    <article className="group relative border border-black/10 bg-black/5 p-8 rounded-2xl hover:border-black/25 transition-colors">
      <div
        className={`flex flex-col gap-8 items-center ${
          index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
        }`}
      >
        <div className="flex-1">
          {program.level && (
            <div className="inline-block px-3 py-1 bg-black/10 text-[10px] font-bold uppercase tracking-widest rounded-full mb-4">
              {program.level}
            </div>
          )}
          <h3 className="text-2xl font-bold text-zinc-900 mb-3">{program.title}</h3>
          <p className="text-zinc-700 mb-4 max-w-xl">{program.description}</p>
          <p className="text-zinc-600 text-sm mb-8">
            {program.location}
            {program.price_inr === 0 ? " · Free" : ` · ₹${program.price_inr.toLocaleString("en-IN")}`}
          </p>
          <button
            type="button"
            onClick={() => openProgramDetail(program)}
            className="tap-area inline-flex items-center px-8 py-3 text-sm font-bold tracking-widest uppercase rounded-md bg-[var(--brand-cta)] text-black hover:brightness-110"
          >
            {program.price_inr === 0 ? "Register free" : "Register"}{" "}
            <ArrowRight className="ml-2 w-4 h-4" />
          </button>
        </div>
        <div className="relative w-full md:w-1/3 h-64 md:h-72 rounded-xl overflow-hidden bg-black/10">
          <Photo
            src={program.image_url}
            alt={program.title}
            fit="cover"
            className="absolute inset-0 h-full w-full"
          />
        </div>
      </div>
    </article>
  );
}

/** Peaks — former courses */
export function CoursesListSection({ programs }: { programs: Program[] }) {
  const items = programs.filter((p) => p.kind === "course" && p.active);

  return (
    <TripSectionShell id="peaks" theme="peaks">
      <div className="space-y-8">
        {items.length === 0 ? (
          <p className="text-zinc-600">No peak trips listed yet.</p>
        ) : (
          items.map((program, index) => (
            <ProgramRow key={program.id} program={program} index={index} />
          ))
        )}
      </div>
    </TripSectionShell>
  );
}

/** Sky — former services / sessions */
export function SessionsListSection({ programs }: { programs: Program[] }) {
  const items = programs.filter((p) => {
    if (!p.active) return false;
    if (p.kind === "session") return true;
    return p.kind === "event" && (p.event_category === "other" || !p.event_category);
  });

  return (
    <TripSectionShell id="sky" theme="sky">
      <div className="grid md:grid-cols-2 gap-8">
        {items.length === 0 ? (
          <p className="text-zinc-600">No sky trips listed yet.</p>
        ) : (
          items.map((program) => <EventCard key={program.id} program={program} />)
        )}
      </div>
    </TripSectionShell>
  );
}

/** Highs — former tours & walk */
export function ToursListSection({ programs }: { programs: Program[] }) {
  const items = programs.filter((p) => p.kind === "camp" && p.active);

  return (
    <TripSectionShell id="highs" theme="highs">
      <div className="space-y-8">
        {items.length === 0 ? (
          <p className="text-zinc-600">No highs scheduled yet.</p>
        ) : (
          items.map((program, index) => (
            <ProgramRow key={program.id} program={program} index={index} />
          ))
        )}
      </div>
    </TripSectionShell>
  );
}

/** Coastal — new */
export function CoastalListSection({ programs }: { programs: Program[] }) {
  const items = programs.filter(
    (p) => p.kind === "event" && p.active && p.event_category === "coastal",
  );

  return (
    <TripSectionShell id="coastal" theme="coastal">
      <div className="grid md:grid-cols-2 gap-8">
        {items.length === 0 ? (
          <p className="text-zinc-600">No coastal trips listed yet.</p>
        ) : (
          items.map((program) => <EventCard key={program.id} program={program} />)
        )}
      </div>
    </TripSectionShell>
  );
}
