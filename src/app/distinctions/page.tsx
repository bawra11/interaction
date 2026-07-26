import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { DISTINCTION_TYPES } from "@/lib/data/seed";

export default function DistinctionsPage() {
  return (
    <>
      <PageHero
        eyebrow="Distinction Services"
        title="Criteria, Rewards & Application"
        description="Explore distinction pathways, understand eligibility, and submit your portfolio for review. International card payments via Stripe."
        cta={{ href: "/distinctions/apply", label: "Apply Now" }}
      />

      <section className="py-20 bg-black">
        <div className="container mx-auto px-6 space-y-16">
          {DISTINCTION_TYPES.map((dtype) => (
            <article key={dtype.id} className="grid lg:grid-cols-2 gap-10 border border-zinc-900 rounded-2xl p-8 bg-zinc-950/50">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-2">Fee · ${dtype.fee_usd} USD</p>
                <h2 className="text-3xl md:text-4xl font-bold uppercase mb-4">{dtype.name}</h2>
                <p className="text-zinc-400 leading-relaxed mb-8">{dtype.description}</p>
                <Link
                  href={`/distinctions/apply?type=${dtype.slug}`}
                  className="inline-flex items-center px-6 py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md hover:bg-zinc-200"
                >
                  Apply for {dtype.name} <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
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
