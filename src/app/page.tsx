import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AboutAccordion } from "@/components/AboutAccordion";
import { FAQList } from "@/components/FAQList";
import { PortfolioMarquee } from "@/components/PortfolioMarquee";
import { HERO_IMAGES, MARQUEE_ITEMS } from "@/lib/data/seed";

export default function HomePage() {
  const marquee = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <>
      <section id="home" className="relative min-h-screen bg-black pt-28 flex flex-col overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] pointer-events-none opacity-20 hidden md:block">
          <div className="absolute top-0 right-0 w-full h-full border-[40px] border-zinc-800 rounded-full translate-x-1/3 -translate-y-1/3" />
          <div className="absolute top-0 right-0 w-3/4 h-3/4 border-[40px] border-zinc-800 rounded-full translate-x-1/4 -translate-y-1/4 mt-[12.5%] mr-[12.5%]" />
          <div className="absolute top-0 right-0 w-1/2 h-1/2 border-[40px] border-zinc-800 rounded-full translate-x-[15%] -translate-y-[15%] mt-[25%] mr-[25%]" />
        </div>

        <div className="container mx-auto px-6 relative z-10 mb-16">
          <div className="max-w-4xl mt-12">
            <p className="text-zinc-500 text-xs font-bold tracking-[0.2em] uppercase mb-4">Curated Visions from</p>
            <div className="flex flex-col md:flex-row items-end gap-8 mb-4">
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-medium text-white leading-[0.9] tracking-tight">
                INDIAN VISUAL ARTS <br /> FOUNDATION
              </h1>
              <Link
                href="/register"
                className="mb-2 whitespace-nowrap inline-flex items-center justify-center px-8 py-3 text-sm font-bold tracking-widest uppercase transition-all duration-300 rounded-md bg-white text-black hover:bg-zinc-200"
              >
                Join Us <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="w-full bg-gradient-to-r from-transparent via-zinc-900/50 to-transparent py-4 border-y border-zinc-800 mb-8 overflow-hidden flex">
          <div className="animate-marquee hover-pause whitespace-nowrap flex gap-12 items-center">
            {marquee.map((item, i) => (
              <span key={`${item}-${i}`} className="text-zinc-500 text-xs font-bold tracking-[0.35em]">
                {item} <span className="text-zinc-700 mx-4">•</span>
              </span>
            ))}
          </div>
        </div>

        <div className="container mx-auto px-6 pb-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 h-[600px]">
            <div className="flex flex-col gap-4 h-full">
              <div className="relative flex-grow h-3/5 rounded-2xl overflow-hidden group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={HERO_IMAGES[0]} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Portrait" />
              </div>
              <div className="relative flex-grow h-2/5 rounded-2xl overflow-hidden group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={HERO_IMAGES[1]} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Landscape" />
              </div>
            </div>
            <div className="flex flex-col gap-4 h-full">
              <div className="relative flex-grow h-3/5 rounded-2xl overflow-hidden group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={HERO_IMAGES[2]} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Festival" />
              </div>
              <div className="relative flex-grow h-2/5 rounded-2xl overflow-hidden group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={HERO_IMAGES[3]} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Nature" />
              </div>
            </div>
            <div className="relative rounded-2xl overflow-hidden group h-full bg-white/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={HERO_IMAGES[4]} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Portrait" />
            </div>
            <div className="flex flex-col gap-4 h-full">
              <div className="relative flex-grow h-3/5 rounded-2xl overflow-hidden group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={HERO_IMAGES[5]} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Culture" />
              </div>
              <div className="relative flex-grow h-2/5 rounded-2xl overflow-hidden group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={HERO_IMAGES[6]} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Scene" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="py-24 bg-black border-t border-zinc-900">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="absolute inset-0 border-2 border-zinc-800 translate-x-4 translate-y-4 rounded-3xl" />
              <div className="relative rounded-3xl overflow-hidden aspect-[4/3] grayscale hover:grayscale-0 transition-all duration-700">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/CM_DSC_2543-Edit.jpg" alt="Culture" className="w-full h-full object-cover" />
                <div className="absolute bottom-0 left-0 p-8 bg-gradient-to-t from-black/90 to-transparent w-full">
                  <h3 className="text-white font-bold text-lg mb-2">FACES OF RESILIENCE</h3>
                  <p className="text-zinc-400 text-xs tracking-wider">PROJECT 2024</p>
                </div>
              </div>
            </div>
            <div>
              <div className="mb-12 text-left">
                <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">About Us</span>
                <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight">We Are IVAF</h2>
              </div>
              <p className="text-zinc-400 leading-relaxed mb-8">
                The Indian Visual Arts Foundation is dedicated to preserving and promoting the rich visual heritage of India. Through a blend of distinction services, educational courses, and curated exhibitions, we provide a platform for artists to explore Thematic, Nature, Architecture, and Conceptual photography.
              </p>
              <AboutAccordion />
            </div>
          </div>
        </div>
      </section>

      <section id="service" className="py-24 bg-zinc-950">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="mb-12 text-left">
                <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">What We Do</span>
                <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight">Distinction Service</h2>
              </div>
              <p className="text-zinc-400 leading-relaxed mb-8">
                We offer specialized photography distinction pathways with clear criteria, meaningful rewards, and a guided application process culminating in international payment and verification.
              </p>
              <ul className="space-y-4 mb-8">
                {["Portfolio Reviews", "Exhibition Curation", "Archival Printing", "Mentorship Programs"].map((item) => (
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
                  View Distinctions <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
                <Link
                  href="/distinguished"
                  className="inline-flex items-center justify-center px-8 py-3 text-sm font-bold tracking-widest uppercase transition-all duration-300 rounded-md border border-zinc-700 text-zinc-300 hover:bg-zinc-900"
                >
                  Distinguished Members
                </Link>
              </div>
            </div>
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/award.png" alt="Distinction" className="rounded-lg w-full h-96 object-cover opacity-80 hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute -bottom-6 -left-6 bg-black p-6 border border-zinc-800 rounded-lg max-w-xs hidden md:block">
                <p className="text-zinc-500 text-xs uppercase tracking-widest mb-2">Photographed by</p>
                <p className="text-white font-bold">Sunita Aich</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="portfolio" className="py-24 bg-black relative overflow-hidden">
        <div className="container mx-auto px-6 mb-12">
          <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">Portfolio</span>
          <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight">Explore Our Photography Work</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/members-gallery" className="text-xs uppercase tracking-widest text-zinc-400 hover:text-white border border-zinc-800 px-4 py-2 rounded-full">Members Gallery</Link>
            <Link href="/behind-the-scenes" className="text-xs uppercase tracking-widest text-zinc-400 hover:text-white border border-zinc-800 px-4 py-2 rounded-full">Behind the Scenes</Link>
          </div>
        </div>
        <PortfolioMarquee />
      </section>

      <section id="courses" className="py-24 bg-zinc-950">
        <div className="container mx-auto px-6">
          <div className="mb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">Learn With Us</span>
              <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight">Our Courses</h2>
            </div>
            <div className="flex gap-3">
              <Link href="/courses" className="text-xs uppercase tracking-widest border border-zinc-700 px-4 py-2 rounded-md hover:bg-white hover:text-black">All Courses</Link>
              <Link href="/events" className="text-xs uppercase tracking-widest border border-zinc-700 px-4 py-2 rounded-md hover:bg-white hover:text-black">Events</Link>
              <Link href="/camps" className="text-xs uppercase tracking-widest border border-zinc-700 px-4 py-2 rounded-md hover:bg-white hover:text-black">Camps</Link>
            </div>
          </div>

          <div className="space-y-12">
            <div className="group border border-zinc-900 bg-black p-8 rounded-2xl hover:border-zinc-700 transition-colors">
              <div className="flex flex-col md:flex-row gap-8 items-center">
                <div className="flex-1">
                  <div className="inline-block px-3 py-1 bg-zinc-900 text-zinc-300 text-[10px] font-bold uppercase tracking-widest rounded-full mb-4">Beginner</div>
                  <h3 className="text-3xl font-bold text-white uppercase mb-4">Basic Photography</h3>
                  <p className="text-zinc-400 mb-6 max-w-lg">Master the fundamentals of composition, exposure, and lighting. Perfect for those starting their journey with a DSLR or Mirrorless camera.</p>
                  <Link href="/courses/basic-photography/register" className="inline-flex items-center justify-center px-8 py-3 text-sm font-bold tracking-widest uppercase rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white">
                    Enroll Now <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </div>
                <div className="w-full md:w-1/3 aspect-square md:aspect-auto md:h-64 rounded-xl overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/SM_IMG_0912.jpg" alt="Course 1" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                </div>
              </div>
            </div>

            <div className="group border border-zinc-900 bg-black p-8 rounded-2xl hover:border-zinc-700 transition-colors">
              <div className="flex flex-col md:flex-row-reverse gap-8 items-center">
                <div className="flex-1">
                  <div className="inline-block px-3 py-1 bg-zinc-900 text-zinc-300 text-[10px] font-bold uppercase tracking-widest rounded-full mb-4">Advanced</div>
                  <h3 className="text-3xl font-bold text-white uppercase mb-4">Street & Documentary</h3>
                  <p className="text-zinc-400 mb-6 max-w-lg">Learn to capture the soul of the streets with storytelling, candid moments, and ethical public photography.</p>
                  <Link href="/courses/street-documentary/register" className="inline-flex items-center justify-center px-8 py-3 text-sm font-bold tracking-widest uppercase rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white">
                    Enroll Now <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </div>
                <div className="w-full md:w-1/3 aspect-square md:aspect-auto md:h-64 rounded-xl overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/DR_Tradition and modernity.jpg" alt="Course 2" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-black">
        <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <span className="block text-xs font-bold tracking-[0.2em] text-zinc-500 mb-2 uppercase">FAQ</span>
            <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-wide text-white leading-tight mb-6">Frequently Asked Questions</h2>
            <p className="text-zinc-500 mb-4">Can&apos;t find what you&apos;re looking for?</p>
            <Link href="/#contact" className="bg-zinc-800 text-white px-6 py-2 rounded-lg text-xs font-bold hover:bg-zinc-700 border border-zinc-700">
              Contact us directly.
            </Link>
          </div>
          <div className="lg:col-span-8">
            <FAQList />
          </div>
        </div>
      </section>
    </>
  );
}
