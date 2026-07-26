"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Program } from "@/lib/types";
import { Photo } from "@/components/Photo";
import { ProgramRegisterForm } from "@/components/forms/ProgramRegisterForm";

const KIND_BASE: Record<Program["kind"], string> = {
  course: "/courses",
  event: "/events",
  camp: "/camps",
};

export function ProgramDetail({ program }: { program: Program }) {
  const base = KIND_BASE[program.kind];
  const priceLabel =
    program.price_inr === 0 ? "Free" : `₹${program.price_inr.toLocaleString("en-IN")}`;

  return (
    <section className="pt-28 pb-20 bg-black min-h-screen">
      <div className="container mx-auto px-6">
        <Link
          href={base}
          className="inline-flex items-center text-xs uppercase tracking-widest text-zinc-500 hover:text-white mb-10"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-2" /> All {program.kind}s
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-6 space-y-6">
            {program.level && (
              <div className="inline-block px-3 py-1 bg-zinc-900 text-zinc-300 text-[10px] font-bold uppercase tracking-widest rounded-full">
                {program.level}
              </div>
            )}
            <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight">
              {program.title}
            </h1>
            <p className="text-zinc-400 text-lg max-w-xl">{program.description}</p>
            <p className="text-sm text-zinc-500 uppercase tracking-widest">
              {[program.location, priceLabel].filter(Boolean).join(" · ")}
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {program.features.map((f) => (
                <li key={f} className="text-zinc-400 text-sm flex items-center">
                  <span className="w-1 h-1 bg-zinc-600 rounded-full mr-3" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="rounded-xl overflow-hidden bg-zinc-900 mt-8">
              <Photo src={program.image_url} alt={program.title} natural className="w-full max-h-[28rem]" />
            </div>
          </div>

          <div id="register" className="lg:col-span-6 scroll-mt-28">
            <div className="border border-zinc-800 bg-zinc-950/60 rounded-2xl p-6 sm:p-8">
              <h2 className="text-xl font-bold uppercase tracking-wide text-white mb-1">
                Register{program.price_inr > 0 ? " & pay" : ""}
              </h2>
              <p className="text-zinc-500 text-sm mb-8">
                {program.price_inr === 0
                  ? "Confirm your free spot below."
                  : "Fill the form, then pay securely with Razorpay (demo mode without keys)."}
              </p>
              <ProgramRegisterForm program={program} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
