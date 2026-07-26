"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PROGRAMS } from "@/lib/data/seed";
import type { Program } from "@/lib/types";
import { useFormModals } from "@/components/FormModalsProvider";
import { Photo } from "@/components/Photo";

function programHref(program: Program) {
  const base =
    program.kind === "course" ? "/courses" : program.kind === "event" ? "/events" : "/camps";
  return `${base}/${program.slug}`;
}

function ProgramList({
  kind,
  title,
  eyebrow,
  description,
}: {
  kind: Program["kind"];
  title: string;
  eyebrow: string;
  description: string;
}) {
  const { openProgramRegister } = useFormModals();
  const items = PROGRAMS.filter((p) => p.kind === kind && p.active);

  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} description={description} />
      <section className="py-16 bg-black">
        <div className="container mx-auto px-6 space-y-8">
          {items.map((program) => (
            <article
              key={program.id}
              className="group border border-zinc-900 bg-zinc-950/40 p-8 rounded-2xl hover:border-zinc-700 transition-colors"
            >
              <div className="flex flex-col md:flex-row gap-8 items-center">
                <div className="flex-1">
                  {program.level && (
                    <div className="inline-block px-3 py-1 bg-zinc-900 text-zinc-300 text-[10px] font-bold uppercase tracking-widest rounded-full mb-4">
                      {program.level}
                    </div>
                  )}
                  <h2 className="text-3xl font-bold text-white uppercase mb-3">{program.title}</h2>
                  <p className="text-zinc-400 mb-4 max-w-xl">{program.description}</p>
                  <p className="text-zinc-500 text-sm mb-6">
                    {program.location}
                    {program.price_inr === 0 ? " · Free" : ` · ₹${program.price_inr.toLocaleString("en-IN")}`}
                  </p>
                  <ul className="grid grid-cols-2 gap-2 mb-8">
                    {program.features.map((f: string) => (
                      <li key={f} className="text-zinc-500 text-sm flex items-center">
                        <span className="w-1 h-1 bg-zinc-700 rounded-full mr-2" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => openProgramRegister(program)}
                      className="inline-flex items-center px-8 py-3 text-sm font-bold tracking-widest uppercase rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                    >
                      {program.price_inr === 0 ? "Register free" : "Register & pay"}{" "}
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </button>
                    <Link
                      href={programHref(program)}
                      prefetch
                      className="inline-flex items-center px-6 py-3 text-xs font-bold tracking-widest uppercase rounded-md border border-zinc-800 text-zinc-500 hover:text-white hover:border-zinc-600"
                    >
                      Details
                    </Link>
                  </div>
                </div>
                <Link
                  href={programHref(program)}
                  prefetch
                  className="w-full md:w-1/3 rounded-xl overflow-hidden bg-zinc-900 flex items-center justify-center grayscale group-hover:grayscale-0 transition-all duration-500"
                >
                  <Photo src={program.image_url} alt={program.title} natural className="w-full max-h-72" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export default function CoursesPage() {
  return (
    <ProgramList
      kind="course"
      eyebrow="Learn With Us"
      title="Photography Courses"
      description="Structured courses with Razorpay checkout for paid enrollments. Free courses skip payment."
    />
  );
}
