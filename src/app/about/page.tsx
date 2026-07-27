import { AboutAccordion } from "@/components/AboutAccordion";
import { Photo } from "@/components/Photo";
import { IMAGES, PAGE_COPY } from "@/lib/content";

export default function AboutPage() {
  const { about } = PAGE_COPY;

  return (
    <section className="py-24 bg-black border-t border-zinc-900 pt-32">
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
              <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">{about.eyebrow}</span>
              <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight">
                {about.title}
              </h2>
            </div>
            <p className="text-zinc-400 leading-relaxed mb-8">{about.body}</p>
            <AboutAccordion />
          </div>
        </div>
      </div>
    </section>
  );
}
