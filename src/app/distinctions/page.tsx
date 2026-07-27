"use client";

import Link from "next/link";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { DISTINCTION_TYPES } from "@/lib/data/seed";
import { IMAGES, PAGE_COPY } from "@/lib/content";
import { useFormModals } from "@/components/FormModalsProvider";
import { Photo } from "@/components/Photo";

export default function DistinctionsPage() {
  const { openDistinctionApply } = useFormModals();
  const { distinction } = PAGE_COPY;

  return (
    <>
      <section className="pt-32 pb-24 bg-zinc-950">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="mb-12 text-left">
                <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">
                  {distinction.eyebrow}
                </span>
                <h1 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight">
                  {distinction.title}
                </h1>
              </div>
              <p className="text-zinc-400 leading-relaxed mb-8">{distinction.body}</p>
              <ul className="space-y-4 mb-8">
                {distinction.highlights.map((item) => (
                  <li key={item} className="flex items-center text-zinc-300">
                    <div className="w-1.5 h-1.5 bg-white rounded-full mr-4" />
                    <span className="uppercase tracking-wide text-sm">{item}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#pathways"
                  className="inline-flex items-center justify-center px-8 py-3 text-sm font-bold tracking-widest uppercase transition-all duration-300 rounded-md bg-zinc-800 text-white hover:bg-white hover:text-black"
                >
                  {distinction.viewDistinctionsCta} <ArrowRight className="ml-2 w-4 h-4" />
                </a>
                <Link
                  href="/members?kind=distinguished"
                  className="inline-flex items-center justify-center gap-2 px-8 py-3 text-sm font-bold tracking-widest uppercase transition-all duration-300 rounded-md border border-zinc-700 text-zinc-300 hover:bg-zinc-900"
                >
                  {distinction.distinguishedMembersCta}
                  <ShieldCheck className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="rounded-lg overflow-hidden bg-zinc-900 opacity-90 hover:opacity-100 transition-opacity duration-500">
                <Photo src={IMAGES.award} alt={distinction.awardAlt} natural className="w-full max-h-[28rem]" />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-black p-6 border border-zinc-800 rounded-lg max-w-xs hidden md:block">
                <p className="text-zinc-500 text-xs uppercase tracking-widest mb-2">{distinction.photographedByLabel}</p>
                <p className="text-white font-bold">{distinction.photographedByName}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="pathways" className="py-20 bg-black scroll-mt-24">
        <div className="container mx-auto px-6 mb-12">
          <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">
            {distinction.pathwaysEyebrow}
          </span>
          <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-wide text-white leading-tight">
            {distinction.pathwaysTitle}
          </h2>
          <p className="text-zinc-400 mt-4 max-w-2xl leading-relaxed">{distinction.pathwaysBody}</p>
        </div>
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
                  {distinction.applyPrefix} {dtype.name} <ArrowRight className="ml-2 w-4 h-4" />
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
