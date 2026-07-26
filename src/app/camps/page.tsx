"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PROGRAMS } from "@/lib/data/seed";
import { useFormModals } from "@/components/FormModalsProvider";
import { Photo } from "@/components/Photo";

export default function CampsPage() {
  const { openProgramRegister } = useFormModals();
  const items = PROGRAMS.filter((p) => p.kind === "camp" && p.active);

  return (
    <>
      <PageHero
        eyebrow="Immersive Camps"
        title="Photography camps"
        description="Multi-day field camps with mentoring, reviews, and Razorpay payment for enrollment."
      />
      <section className="py-16 bg-black">
        <div className="container mx-auto px-6 space-y-8">
          {items.map((camp) => (
            <article
              key={camp.id}
              className="grid md:grid-cols-2 gap-0 border border-zinc-900 rounded-2xl overflow-hidden"
            >
              <Link href={`/camps/${camp.slug}`} prefetch className="w-full bg-zinc-900 flex items-center justify-center min-h-72">
                <Photo src={camp.image_url} alt={camp.title} natural className="w-full max-h-[28rem]" />
              </Link>
              <div className="p-8 bg-zinc-950/50 flex flex-col justify-center">
                <p className="text-xs uppercase tracking-widest text-zinc-500 mb-2">
                  {camp.location} · ₹{camp.price_inr.toLocaleString("en-IN")}
                </p>
                <h2 className="text-3xl font-bold uppercase mb-4">{camp.title}</h2>
                <p className="text-zinc-400 mb-6">{camp.description}</p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openProgramRegister(camp)}
                    className="inline-flex items-center self-start px-6 py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md"
                  >
                    Register & pay <ArrowRight className="ml-2 w-4 h-4" />
                  </button>
                  <Link
                    href={`/camps/${camp.slug}`}
                    prefetch
                    className="inline-flex items-center self-start px-6 py-3 border border-zinc-800 text-zinc-400 text-xs font-bold uppercase tracking-widest rounded-md hover:text-white"
                  >
                    Details
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
