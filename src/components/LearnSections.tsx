"use client";

import { ArrowRight } from "lucide-react";
import { PROGRAMS } from "@/lib/data/seed";
import { PAGE_COPY } from "@/lib/content";
import { useFormModals } from "@/components/FormModalsProvider";
import { Photo } from "@/components/Photo";

export function CoursesListSection() {
  const { openProgramDetail } = useFormModals();
  const items = PROGRAMS.filter((p) => p.kind === "course" && p.active);
  const copy = PAGE_COPY.learn.courses;

  return (
    <section id="courses" className="py-16 bg-black border-b border-zinc-900">
      <div className="container mx-auto px-6 mb-10">
        <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">
          {copy.eyebrow}
        </span>
        <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-wide text-white leading-tight">
          {copy.title}
        </h2>
        <p className="text-zinc-400 mt-4 max-w-2xl">{copy.body}</p>
      </div>
      <div className="container mx-auto px-6 space-y-8">
        {items.map((program, index) => (
          <article
            key={program.id}
            className="group border border-zinc-900 bg-zinc-950/40 p-8 rounded-2xl hover:border-zinc-700 transition-colors"
          >
            <div
              className={`flex flex-col gap-8 items-center ${
                index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
              }`}
            >
              <div className="flex-1">
                {program.level && (
                  <div className="inline-block px-3 py-1 bg-zinc-900 text-zinc-300 text-[10px] font-bold uppercase tracking-widest rounded-full mb-4">
                    {program.level}
                  </div>
                )}
                <h3 className="text-3xl font-bold text-white uppercase mb-3">{program.title}</h3>
                <p className="text-zinc-400 mb-4 max-w-xl">{program.description}</p>
                <p className="text-zinc-500 text-sm mb-8">
                  {program.location}
                  {program.price_inr === 0 ? " · Free" : ` · ₹${program.price_inr.toLocaleString("en-IN")}`}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openProgramDetail(program)}
                    className="inline-flex items-center px-8 py-3 text-sm font-bold tracking-widest uppercase rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  >
                    {program.price_inr === 0 ? "Register free" : "Register & pay"}{" "}
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openProgramDetail(program)}
                    className="inline-flex items-center px-6 py-3 text-xs font-bold tracking-widest uppercase rounded-md border border-zinc-800 text-zinc-500 hover:text-white hover:border-zinc-600"
                  >
                    Details
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openProgramDetail(program)}
                className="w-full md:w-1/3 rounded-xl overflow-hidden bg-zinc-900 flex items-center justify-center grayscale group-hover:grayscale-0 transition-all duration-500 text-left"
              >
                <Photo src={program.image_url} alt={program.title} natural className="w-full max-h-72" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function EventsListSection() {
  const { openProgramDetail } = useFormModals();
  const items = PROGRAMS.filter((p) => p.kind === "event" && p.active);
  const copy = PAGE_COPY.learn.events;

  return (
    <section id="events" className="py-16 bg-black border-b border-zinc-900">
      <div className="container mx-auto px-6 mb-10">
        <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">
          {copy.eyebrow}
        </span>
        <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-wide text-white leading-tight">
          {copy.title}
        </h2>
        <p className="text-zinc-400 mt-4 max-w-2xl">{copy.body}</p>
      </div>
      <div className="container mx-auto px-6 grid md:grid-cols-2 gap-8">
        {items.map((event) => (
          <article key={event.id} className="border border-zinc-900 rounded-2xl overflow-hidden bg-zinc-950/40">
            <button
              type="button"
              onClick={() => openProgramDetail(event)}
              className="w-full bg-zinc-900 flex items-center justify-center min-h-48 text-left"
            >
              <Photo src={event.image_url} alt={event.title} natural className="w-full max-h-72" />
            </button>
            <div className="p-6">
              <p className="text-xs uppercase tracking-widest text-zinc-500 mb-2">
                {event.price_inr === 0 ? "Free entry" : `₹${event.price_inr.toLocaleString("en-IN")}`}
              </p>
              <h3 className="text-2xl font-bold mb-3">{event.title}</h3>
              <p className="text-zinc-400 text-sm mb-6">{event.description}</p>
              <div className="flex flex-wrap gap-4 items-center">
                <button
                  type="button"
                  onClick={() => openProgramDetail(event)}
                  className="inline-flex items-center text-sm font-bold uppercase tracking-widest text-white hover:underline"
                >
                  Register & pay <ArrowRight className="ml-2 w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openProgramDetail(event)}
                  className="text-xs uppercase tracking-widest text-zinc-500 hover:text-white"
                >
                  Details
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ToursListSection() {
  const { openProgramDetail } = useFormModals();
  const items = PROGRAMS.filter((p) => p.kind === "camp" && p.active);
  const copy = PAGE_COPY.learn.tours;

  return (
    <section id="tours" className="py-16 bg-black">
      <div className="container mx-auto px-6 mb-10">
        <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">
          {copy.eyebrow}
        </span>
        <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-wide text-white leading-tight">
          {copy.title}
        </h2>
        <p className="text-zinc-400 mt-4 max-w-2xl">{copy.body}</p>
      </div>
      <div className="container mx-auto px-6 space-y-8">
        {items.map((program, index) => (
          <article
            key={program.id}
            className="group border border-zinc-900 bg-zinc-950/40 p-8 rounded-2xl hover:border-zinc-700 transition-colors"
          >
            <div
              className={`flex flex-col gap-8 items-center ${
                index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
              }`}
            >
              <div className="flex-1">
                <h3 className="text-3xl font-bold text-white uppercase mb-3">{program.title}</h3>
                <p className="text-zinc-400 mb-4 max-w-xl">{program.description}</p>
                <p className="text-zinc-500 text-sm mb-8">
                  {program.location}
                  {program.price_inr === 0 ? " · Free" : ` · ₹${program.price_inr.toLocaleString("en-IN")}`}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openProgramDetail(program)}
                    className="inline-flex items-center px-8 py-3 text-sm font-bold tracking-widest uppercase rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  >
                    {program.price_inr === 0 ? "Register free" : "Register & pay"}{" "}
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openProgramDetail(program)}
                    className="inline-flex items-center px-6 py-3 text-xs font-bold tracking-widest uppercase rounded-md border border-zinc-800 text-zinc-500 hover:text-white hover:border-zinc-600"
                  >
                    Details
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openProgramDetail(program)}
                className="w-full md:w-1/3 rounded-xl overflow-hidden bg-zinc-900 flex items-center justify-center grayscale group-hover:grayscale-0 transition-all duration-500 text-left"
              >
                <Photo src={program.image_url} alt={program.title} natural className="w-full max-h-72" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
