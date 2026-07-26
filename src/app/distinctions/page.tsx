"use client";

import { ArrowRight, Check } from "lucide-react";
import { DISTINCTION_TYPES } from "@/lib/data/seed";
import { useFormModals } from "@/components/FormModalsProvider";

export default function DistinctionsPage() {
  const { openDistinctionApply } = useFormModals();

  return (
    <>
      <section className="pt-32 pb-12 bg-black border-b border-zinc-900 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[420px] h-[420px] pointer-events-none opacity-20 hidden md:block">
          <div className="absolute top-0 right-0 w-full h-full border-[32px] border-zinc-800 rounded-full translate-x-1/3 -translate-y-1/3" />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-3 uppercase">
            Distinction Services
          </span>
          <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-wide text-white leading-tight max-w-4xl">
            Criteria, Rewards & Application
          </h1>
          <p className="text-zinc-400 mt-6 max-w-2xl leading-relaxed">
            Explore distinction pathways, understand eligibility, and submit your portfolio for review. International card payments via Stripe.
          </p>
          <button
            type="button"
            onClick={() => openDistinctionApply()}
            className="mt-8 inline-flex items-center justify-center px-8 py-3 text-sm font-bold tracking-widest uppercase rounded-md bg-white text-black hover:bg-zinc-200"
          >
            Apply Now <ArrowRight className="ml-2 w-4 h-4" />
          </button>
        </div>
      </section>

      <section className="py-20 bg-black">
        <div className="container mx-auto px-6 space-y-16">
          {DISTINCTION_TYPES.map((dtype) => (
            <article
              key={dtype.id}
              className="grid lg:grid-cols-2 gap-10 border border-zinc-900 rounded-2xl p-8 bg-zinc-950/50"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-2">
                  Fee · ${dtype.fee_usd} USD
                </p>
                <h2 className="text-3xl md:text-4xl font-bold uppercase mb-4">{dtype.name}</h2>
                <p className="text-zinc-400 leading-relaxed mb-8">{dtype.description}</p>
                <button
                  type="button"
                  onClick={() => openDistinctionApply(dtype.slug)}
                  className="inline-flex items-center px-6 py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md hover:bg-zinc-200"
                >
                  Apply for {dtype.name} <ArrowRight className="ml-2 w-4 h-4" />
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-white mb-4">Criteria</h3>
                  <ul className="space-y-3">
                    {dtype.criteria.map((c: string) => (
                      <li key={c} className="flex gap-3 text-sm text-zinc-400">
                        <Check className="w-4 h-4 text-white shrink-0 mt-0.5" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-white mb-4">Rewards</h3>
                  <ul className="space-y-3">
                    {dtype.rewards.map((r: string) => (
                      <li key={r} className="flex gap-3 text-sm text-zinc-400">
                        <Check className="w-4 h-4 text-white shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
