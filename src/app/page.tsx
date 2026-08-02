import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AboutAccordion } from "@/components/AboutAccordion";
import { FAQList } from "@/components/FAQList";
import { HeroPhotoGrid } from "@/components/HeroPhotoGrid";
import { Photo } from "@/components/Photo";
import { IMAGES, PAGE_COPY } from "@/lib/content";
import { MARQUEE_ITEMS } from "@/lib/data/seed";
import {
  getHeroPhotoPool,
  getPhotoCreditsMap,
  listContentAbout,
  listContentFaqs,
} from "@/lib/content-store";

export default async function HomePage() {
  const { home, about, trips, faq } = PAGE_COPY;
  const [aboutItems, faqItems, heroImages, credits] = await Promise.all([
    listContentAbout(),
    listContentFaqs(),
    getHeroPhotoPool(),
    getPhotoCreditsMap(),
  ]);

  return (
    <>
      <section id="home" className="relative bg-page pt-28 pb-6 md:pb-8 flex flex-col overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-40 hidden md:block">
          <div
            className="absolute -top-20 -right-20 w-[520px] h-[520px] rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, color-mix(in srgb, var(--brand-green) 55%, transparent), transparent 70%)",
            }}
          />
          <div
            className="absolute top-40 -left-24 w-[380px] h-[380px] rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, color-mix(in srgb, var(--brand-cta) 18%, transparent), transparent 70%)",
            }}
          />
        </div>

        <div className="container mx-auto px-6 relative z-10 mb-4 md:mb-5">
          <div className="max-w-4xl mt-2 md:mt-4">
            <p className="text-[var(--brand-green-bright)] text-sm md:text-base font-[family-name:var(--font-script)] mb-3">
              {home.hero.eyebrow}
            </p>
            <h1 className="text-6xl md:text-8xl lg:text-9xl font-[family-name:var(--font-display)] text-white leading-[0.85] tracking-tight">
              {home.hero.titleLines[0]} <br /> {home.hero.titleLines[1]}
            </h1>
          </div>
        </div>

        <div className="w-full bg-gradient-to-r from-transparent via-[color-mix(in_srgb,var(--brand-green)_20%,transparent)] to-transparent py-2.5 border-y border-theme mb-3 overflow-hidden flex pointer-events-none">
          <div className="animate-marquee hover-pause flex w-max items-center will-change-transform">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="flex shrink-0 items-center gap-12 whitespace-nowrap pr-12"
                aria-hidden={copy === 1 ? true : undefined}
              >
                {MARQUEE_ITEMS.map((item) => (
                  <span key={`${copy}-${item}`} className="text-zinc-500 text-xs font-bold tracking-[0.35em]">
                    {item} <span className="text-zinc-700 mx-4">•</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="w-full">
          <HeroPhotoGrid images={heroImages} credits={credits} />
        </div>
      </section>

      <section id="about" className="py-24 bg-page border-t border-theme scroll-mt-24">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="relative order-2 lg:order-1">
              <div className="absolute inset-0 border-2 border-[var(--brand-green-deep)] translate-x-4 translate-y-4 rounded-3xl" />
              <div className="relative rounded-3xl overflow-hidden bg-zinc-900">
                <Photo src={IMAGES.cmExhibition} alt={about.featureAlt} natural className="w-full" />
                <div className="absolute bottom-0 left-0 p-8 bg-gradient-to-t from-black/90 to-transparent w-full">
                  <h3 className="text-white font-bold text-lg mb-2">{about.featureTitle}</h3>
                  <p className="text-zinc-400 text-xs tracking-wider">{about.featureSubtitle}</p>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <div className="mb-12 text-left">
                <span className="block text-xs font-bold tracking-[0.2em] text-[var(--brand-green-bright)] mb-2 uppercase">
                  {about.eyebrow}
                </span>
                <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight font-[family-name:var(--font-display)]">
                  {about.title}
                </h2>
              </div>
              <p className="text-zinc-400 leading-relaxed mb-8">{about.body}</p>
              <AboutAccordion items={aboutItems} />
              <Link
                href="/travelers"
                className="mt-8 btn-brand inline-flex items-center px-8 py-3 text-sm font-bold tracking-widest uppercase rounded-md transition-colors"
              >
                {home.aboutCta} <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-panel border-t border-theme">
        <div className="container mx-auto px-6 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <span className="block text-xs font-bold tracking-[0.2em] text-[var(--brand-green-bright)] mb-2 uppercase">
              {trips.eyebrow}
            </span>
            <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight font-[family-name:var(--font-display)]">
              {trips.title}
            </h2>
            <p className="text-zinc-400 mt-6 max-w-2xl leading-relaxed">{trips.pageBody}</p>
          </div>
          <Link
            href="/trips"
            className="btn-brand-hot inline-flex items-center self-start md:self-auto px-8 py-3 text-sm font-bold tracking-widest uppercase rounded-md transition-colors"
          >
            {home.tripsCta} <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="py-24 bg-page border-t border-theme">
        <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-4">
            <span className="block text-xs font-bold tracking-[0.2em] text-[var(--brand-green-bright)] mb-2 uppercase">{faq.eyebrow}</span>
            <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight font-[family-name:var(--font-display)]">
              {faq.title}
            </h2>
            <p className="text-zinc-500 mt-6 text-sm">
              {home.faqContactPrompt}{" "}
              <a href="/#contact" className="text-[var(--brand-cta)] underline">
                {home.faqContactCta}
              </a>
            </p>
          </div>
          <div className="lg:col-span-8">
            <FAQList items={faqItems} />
          </div>
        </div>
      </section>
    </>
  );
}
