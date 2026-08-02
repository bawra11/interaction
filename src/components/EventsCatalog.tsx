"use client";

import { ArrowRight } from "lucide-react";
import type { Program } from "@/lib/types";
import { useFormModals } from "@/components/FormModalsProvider";
import { Photo } from "@/components/Photo";
import { TripSectionShell } from "@/components/TripSection";

export function EventCard({ program }: { program: Program }) {
  const { openProgramDetail } = useFormModals();

  return (
    <article className="group relative border border-black/10 rounded-2xl overflow-hidden bg-black/5 hover:border-black/25 transition-colors">
      <div className="relative w-full h-72 md:h-96 overflow-hidden bg-black/10">
        <Photo
          src={program.image_url}
          alt={program.title}
          fit="cover"
          className="absolute inset-0 h-full w-full"
        />
      </div>
      <div className="p-6">
        <p className="text-xs uppercase tracking-widest text-zinc-600 mb-2">
          {[program.location, program.price_inr === 0 ? "Free" : `₹${program.price_inr.toLocaleString("en-IN")}`]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <h3 className="text-2xl font-bold mb-3 text-zinc-900">{program.title}</h3>
        <p className="text-zinc-700 text-sm mb-6">{program.description}</p>
        <button
          type="button"
          onClick={() => openProgramDetail(program)}
          className="tap-area inline-flex items-center text-sm font-bold uppercase tracking-widest text-zinc-900 group-hover:underline"
        >
          {program.price_inr === 0 ? "Register free" : "Register"}{" "}
          <ArrowRight className="ml-2 w-4 h-4" />
        </button>
      </div>
    </article>
  );
}

/** Emerald — former exhibitions */
export function ExhibitionsListSection({ programs }: { programs: Program[] }) {
  const exhibitions = programs.filter(
    (p) => p.kind === "event" && p.active && p.event_category === "exhibition",
  );

  return (
    <TripSectionShell id="emerald" theme="emerald">
      <div className="grid md:grid-cols-2 gap-8">
        {exhibitions.length === 0 ? (
          <p className="text-zinc-600">No emerald trips listed yet.</p>
        ) : (
          exhibitions.map((program) => <EventCard key={program.id} program={program} />)
        )}
      </div>
    </TripSectionShell>
  );
}

/** @deprecated Prefer Trips page sections; kept for any legacy imports. */
export function EventsCatalog({ programs }: { programs: Program[] }) {
  return <ExhibitionsListSection programs={programs} />;
}
