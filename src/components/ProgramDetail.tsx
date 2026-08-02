"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Program } from "@/lib/types";
import { Photo } from "@/components/Photo";
import { ProgramRegisterForm } from "@/components/forms/ProgramRegisterForm";

function programListHref(program: Program) {
  if (program.kind === "course") return "/trips#peaks";
  if (program.kind === "camp") return "/trips#highs";
  if (program.kind === "event" && program.event_category === "exhibition") {
    return "/trips#emerald";
  }
  if (program.kind === "event" && program.event_category === "coastal") {
    return "/trips#coastal";
  }
  return "/trips#sky";
}

function programListLabel(program: Program) {
  if (program.kind === "course") return "Peaks";
  if (program.kind === "camp") return "Highs";
  if (program.kind === "event" && program.event_category === "exhibition") {
    return "Emerald";
  }
  if (program.kind === "event" && program.event_category === "coastal") {
    return "Coastal";
  }
  return "Sky";
}

export function ProgramDetailBody({
  program,
  onRegistered,
  onUsernameTaken,
}: {
  program: Program;
  onRegistered?: () => void;
  onUsernameTaken?: (username: string) => void;
}) {
  const priceLabel =
    program.price_inr === 0 ? "Free" : `₹${program.price_inr.toLocaleString("en-IN")}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
      <div className="lg:col-span-6 space-y-5">
        {program.level && (
          <div className="inline-block px-3 py-1 bg-zinc-900 text-zinc-300 text-[10px] font-bold uppercase tracking-widest rounded-full">
            {program.level}
          </div>
        )}
        <h3 className="text-2xl md:text-3xl font-bold uppercase tracking-wide text-white leading-tight">
          {program.title}
        </h3>
        <p className="text-zinc-400 max-w-xl">{program.description}</p>
        <p className="text-sm text-zinc-500 uppercase tracking-widest">
          {[program.location, priceLabel].filter(Boolean).join(" · ")}
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {program.features.map((f) => (
            <li key={f} className="text-zinc-400 text-sm flex items-center">
              <span className="w-1 h-1 bg-zinc-600 rounded-full mr-3" />
              {f}
            </li>
          ))}
        </ul>
        <div className="relative h-64 md:h-72 rounded-xl overflow-hidden bg-zinc-900 mt-4">
          <Photo
            src={program.image_url}
            alt={program.title}
            fit="cover"
            className="absolute inset-0 h-full w-full"
          />
        </div>
      </div>

      <div id="register" className="lg:col-span-6">
        <div className="border border-zinc-800 bg-zinc-950/60 rounded-2xl p-5 sm:p-6">
          <h4 className="text-lg font-bold uppercase tracking-wide text-white mb-1">
            Register
          </h4>
          <p className="text-zinc-500 text-sm mb-6">
            {program.price_inr === 0
              ? "Confirm your free spot below."
              : "Fill the form and paste your offline payment-slip URL. Admin verifies before confirmation."}
          </p>
          <ProgramRegisterForm
            program={program}
            onSuccess={onRegistered}
            onUsernameTaken={onUsernameTaken}
          />
        </div>
      </div>
    </div>
  );
}

export function ProgramDetail({ program }: { program: Program }) {
  const backHref = programListHref(program);

  return (
    <section className="pt-28 pb-20 bg-page min-h-screen">
      <div className="container mx-auto px-6">
        <Link
          href={backHref}
          className="inline-flex items-center text-xs uppercase tracking-widest text-zinc-500 hover:text-white mb-10"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-2" /> All {programListLabel(program)}
        </Link>
        <ProgramDetailBody program={program} />
      </div>
    </section>
  );
}
