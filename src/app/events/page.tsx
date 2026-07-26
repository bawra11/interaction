"use client";

import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PROGRAMS } from "@/lib/data/seed";
import { useFormModals } from "@/components/FormModalsProvider";

export default function EventsPage() {
  const { openProgramRegister } = useFormModals();
  const items = PROGRAMS.filter((p) => p.kind === "event" && p.active);

  return (
    <>
      <PageHero
        eyebrow="Current Events"
        title="Register for upcoming events"
        description="Exhibition openings, critiques, and community gatherings. Free events skip payment; paid events use Razorpay."
      />
      <section className="py-16 bg-black">
        <div className="container mx-auto px-6 grid md:grid-cols-2 gap-8">
          {items.map((event) => (
            <article key={event.id} className="border border-zinc-900 rounded-2xl overflow-hidden bg-zinc-950/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={event.image_url} alt={event.title} className="w-full h-56 object-cover" />
              <div className="p-6">
                <p className="text-xs uppercase tracking-widest text-zinc-500 mb-2">
                  {event.price_inr === 0 ? "Free entry" : `₹${event.price_inr.toLocaleString("en-IN")}`}
                </p>
                <h2 className="text-2xl font-bold mb-3">{event.title}</h2>
                <p className="text-zinc-400 text-sm mb-6">{event.description}</p>
                <button
                  type="button"
                  onClick={() => openProgramRegister(event)}
                  className="inline-flex items-center text-sm font-bold uppercase tracking-widest text-white hover:underline"
                >
                  Register <ArrowRight className="ml-2 w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
