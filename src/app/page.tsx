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
  const { home, about, distinction, learn, faq } = PAGE_COPY;
  const [aboutItems, faqItems, heroImages, credits] = await Promise.all([
    listContentAbout(),
    listContentFaqs(),
    getHeroPhotoPool(),
    getPhotoCreditsMap(),
  ]);

  return (
    <>
      {/* Hero - Home */}
      <section id="home" className="relative bg-black pt-28 pb-6 md:pb-8 flex flex-col overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] pointer-events-none opacity-20 hidden md:block">
          <div className="absolute top-0 right-0 w-full h-full border-[40px] border-zinc-800 rounded-full translate-x-1/3 -translate-y-1/3" />
          <div className="absolute top-0 right-0 w-3/4 h-3/4 border-[40px] border-zinc-800 rounded-full translate-x-1/4 -translate-y-1/4 mt-[12.5%] mr-[12.5%]" />
          <div className="absolute top-0 right-0 w-1/2 h-1/2 border-[40px] border-zinc-800 rounded-full translate-x-[15%] -translate-y-[15%] mt-[25%] mr-[25%]" />
        </div>

        <div className="container mx-auto px-6 relative z-10 mb-4 md:mb-5">
          <div className="max-w-4xl mt-2 md:mt-4">
            <p className="text-zinc-500 text-xs font-bold tracking-[0.2em] uppercase mb-3">{home.hero.eyebrow}</p>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-white leading-[0.9] tracking-tight">
              {home.hero.titleLines[0]} <br /> {home.hero.titleLines[1]}
            </h1>
          </div>
        </div>

        <div className="w-full bg-gradient-to-r from-transparent via-zinc-900/50 to-transparent py-2.5 border-y border-zinc-800 mb-3 overflow-hidden flex pointer-events-none">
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

      {/* Foundation story (formerly /about) → members CTA */}
      <section id="about" className="py-24 bg-black border-t border-zinc-900 scroll-mt-24">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="relative order-2 lg:order-1">
              <div className="absolute inset-0 border-2 border-zinc-800 translate-x-4 translate-y-4 rounded-3xl" />
              <div className="relative rounded-3xl overflow-hidden grayscale hover:grayscale-0 transition-all duration-700 bg-zinc-900">
                <Photo src={IMAGES.cmExhibition} alt={about.featureAlt} natural className="w-full" />
                <div className="absolute bottom-0 left-0 p-8 bg-gradient-to-t from-black/90 to-transparent w-full">
                  <h3 className="text-white font-bold text-lg mb-2">{about.featureTitle}</h3>
                  <p className="text-zinc-400 text-xs tracking-wider">{about.featureSubtitle}</p>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <div className="mb-12 text-left">
                <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">
                  {about.eyebrow}
                </span>
                <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight">
                  {about.title}
                </h2>
              </div>
              <p className="text-zinc-400 leading-relaxed mb-8">{about.body}</p>
              <AboutAccordion items={aboutItems} />
              <Link
                href="/members"
                className="mt-8 inline-flex items-center px-8 py-3 text-sm font-bold tracking-widest uppercase rounded-md bg-zinc-800 text-white hover:bg-white hover:text-black transition-colors"
              >
                {home.aboutCta} <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Distinction Service → /distinctions */}
      <section className="py-24 bg-zinc-950">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="mb-12 text-left">
                <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">
                  {distinction.eyebrow}
                </span>
                <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight">
                  {distinction.title}
                </h2>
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
                <Link
                  href="/distinctions"
                  className="inline-flex items-center justify-center px-8 py-3 text-sm font-bold tracking-widest uppercase transition-all duration-300 rounded-md bg-zinc-800 text-white hover:bg-white hover:text-black"
                >
                  {home.distinctionCta} <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
                <Link
                  href="/members?kind=distinguished"
                  className="inline-flex items-center justify-center px-8 py-3 text-sm font-bold tracking-widest uppercase transition-all duration-300 rounded-md border border-zinc-700 text-zinc-300 hover:bg-zinc-900"
                >
                  {distinction.distinguishedMembersCta}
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

      {/* Programs → /programs (summary CTA only) */}
      <section className="py-24 bg-black border-t border-zinc-900">
        <div className="container mx-auto px-6 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">
              {learn.eyebrow}
            </span>
            <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight">
              {learn.title}
            </h2>
            <p className="text-zinc-400 mt-6 max-w-2xl leading-relaxed">{learn.homeBody}</p>
          </div>
          <Link
            href="/programs"
            className="inline-flex items-center self-start md:self-auto px-8 py-3 text-sm font-bold tracking-widest uppercase rounded-md bg-zinc-800 text-white hover:bg-white hover:text-black transition-colors"
          >
            {home.learnCta} <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 bg-black border-t border-zinc-900">
        <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-4">
            <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">{faq.eyebrow}</span>
            <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight">
              {faq.title}
            </h2>
          </div>
          <div className="lg:col-span-8">
            <FAQList items={faqItems} />
            <div className="mt-10">
              <p className="text-zinc-500 mb-4">{home.faqContactPrompt}</p>
              <Link
                href="/#contact"
                className="bg-zinc-800 text-white px-6 py-2 rounded-lg text-xs font-bold hover:bg-zinc-700 border border-zinc-700"
              >
                {home.faqContactCta}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
