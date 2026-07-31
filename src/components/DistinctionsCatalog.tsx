"use client";

import { ArrowRight, Check } from "lucide-react";
import type { DistinctionType } from "@/lib/types";
import { PAGE_COPY } from "@/lib/content";
import { useFormModals } from "@/components/FormModalsProvider";
import { DistinctionBadgeIcon } from "@/components/DistinctionTags";
import { Photo } from "@/components/Photo";

export function DistinctionsCatalog({ types }: { types: DistinctionType[] }) {
  const { openDistinctionApply } = useFormModals();
  const { distinction } = PAGE_COPY;

  return (
    <>
      <section className="pt-32 pb-10 bg-zinc-950">
        <div className="container mx-auto px-6">
          <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">
            {distinction.eyebrow}
          </span>
          <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight">
            {distinction.title}
          </h1>
        </div>
      </section>

      <section id="pathways" className="pb-20 bg-black scroll-mt-24">
        <div className="container mx-auto px-6 space-y-16">
          {types.map((dtype) => (
            <article
              key={dtype.id}
              className="group relative grid lg:grid-cols-2 gap-10 border border-zinc-900 rounded-2xl p-8 bg-zinc-950/50 hover:border-zinc-700 transition-colors"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  {dtype.badge_url ? (
                    <Photo src={dtype.badge_url} alt="" className="h-12 w-12" />
                  ) : (
                    <DistinctionBadgeIcon tagOrId={dtype.id} className="h-12 w-12" />
                  )}
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                      Fee · ${dtype.fee_usd} USD
                    </p>
                    <h2 className="text-3xl md:text-4xl font-bold uppercase">{dtype.name}</h2>
                  </div>
                </div>
                <p className="text-zinc-400 leading-relaxed mb-8">{dtype.description}</p>
                <button
                  type="button"
                  onClick={() => openDistinctionApply(dtype.slug)}
                  className="tap-area inline-flex items-center px-6 py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md group-hover:bg-zinc-200"
                >
                  {distinction.applyPrefix} <ArrowRight className="ml-2 w-4 h-4" />
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-white mb-4">
                    {distinction.criteriaHeading}
                  </h3>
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
                  <h3 className="text-sm font-bold uppercase tracking-widest text-white mb-4">
                    {distinction.rewardsHeading}
                  </h3>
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
