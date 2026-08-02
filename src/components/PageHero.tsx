import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

export function PageHero({
  eyebrow,
  eyebrowHref,
  title,
  description,
  cta,
}: {
  eyebrow: string;
  /** When set, eyebrow becomes a back-style link (e.g. All Photos → /gallery). */
  eyebrowHref?: string;
  title: string;
  description?: string;
  cta?: { href: string; label: string };
}) {
  return (
    <section className="pt-32 pb-12 bg-page border-b border-theme relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[420px] h-[420px] pointer-events-none opacity-25 hidden md:block">
        <div className="absolute top-0 right-0 w-full h-full border-[32px] border-[color-mix(in_srgb,var(--brand-green)_35%,transparent)] rounded-full translate-x-1/3 -translate-y-1/3" />
      </div>
      <div className="container mx-auto px-6 relative z-10">
        {eyebrowHref ? (
          <Link
            href={eyebrowHref}
            className="mb-3 inline-flex items-center text-xs font-bold tracking-[0.2em] text-zinc-500 uppercase hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-2" />
            {eyebrow}
          </Link>
        ) : (
          <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-3 uppercase">
            {eyebrow}
          </span>
        )}
        <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-wide text-white leading-tight max-w-4xl">
          {title}
        </h1>
        {description && <p className="text-zinc-400 mt-6 max-w-2xl leading-relaxed">{description}</p>}
        {cta && (
          <Link
            href={cta.href}
            className="mt-8 inline-flex items-center justify-center px-8 py-3 text-sm font-bold tracking-widest uppercase rounded-md bg-white text-black hover:bg-zinc-200"
          >
            {cta.label} <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        )}
      </div>
    </section>
  );
}
