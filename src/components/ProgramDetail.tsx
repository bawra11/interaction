"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Program } from "@/lib/types";
import { Photo } from "@/components/Photo";
import { ProgramRegisterForm } from "@/components/forms/ProgramRegisterForm";

const KIND_BASE: Record<Program["kind"], string> = {
  course: "/learn#courses",
  event: "/learn#events",
  camp: "/camps",
};

const KIND_LABEL: Record<Program["kind"], string> = {
  course: "courses",
  event: "events",
  camp: "camps",
};

export function ProgramDetailBody({
  program,
  onRegistered,
}: {
  program: Program;
  onRegistered?: () => void;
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
        <div className="rounded-xl overflow-hidden bg-zinc-900 mt-4">
          <Photo src={program.image_url} alt={program.title} natural className="w-full max-h-72" />
        </div>
      </div>

      <div id="register" className="lg:col-span-6">
        <div className="border border-zinc-800 bg-zinc-950/60 rounded-2xl p-5 sm:p-6">
          <h4 className="text-lg font-bold uppercase tracking-wide text-white mb-1">
            Register{program.price_inr > 0 ? " & pay" : ""}
          </h4>
          <p className="text-zinc-500 text-sm mb-6">
            {program.price_inr === 0
              ? "Confirm your free spot below."
              : "Fill the form, then pay securely with Razorpay (demo mode without keys)."}
          </p>
          <ProgramRegisterForm program={program} onSuccess={onRegistered} />
        </div>
      </div>
    </div>
  );
}

export function ProgramDetail({ program }: { program: Program }) {
  const backHref = KIND_BASE[program.kind];

  return (
    <section className="pt-28 pb-20 bg-black min-h-screen">
      <div className="container mx-auto px-6">
        <Link
          href={backHref}
          className="inline-flex items-center text-xs uppercase tracking-widest text-zinc-500 hover:text-white mb-10"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-2" /> All {KIND_LABEL[program.kind]}
        </Link>
        <ProgramDetailBody program={program} />
      </div>
    </section>
  );
}
