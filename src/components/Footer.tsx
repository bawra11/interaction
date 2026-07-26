"use client";

import Link from "next/link";
import { Instagram, Facebook, MapPin, Phone, Mail, ArrowRight } from "lucide-react";
import { SITE } from "@/lib/data/seed";
import { useFormModals } from "@/components/FormModalsProvider";

export function Footer() {
  const { openRegister } = useFormModals();

  return (
    <footer id="contact" className="bg-black pt-24 pb-12 border-t border-zinc-900">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/ivaf Logo.png"
              alt="IVAF Logo"
              className="h-12 w-auto object-contain mb-6 opacity-50"
            />
            <p className="text-zinc-500 text-sm leading-relaxed mb-6">
              Capturing the essence of life through the lens.
              <br /> Join us in our journey of visual storytelling.
            </p>
            <div className="flex gap-4">
              <a
                href={SITE.instagram}
                className="w-10 h-10 rounded-full border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white hover:border-white transition-all"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={SITE.facebook}
                className="w-10 h-10 rounded-full border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white hover:border-white transition-all"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold uppercase tracking-widest mb-6 text-sm">Explore</h4>
            <ul className="space-y-3 text-zinc-500 text-sm">
              <li><Link href="/#about" className="hover:text-white transition-colors">About IVAF</Link></li>
              <li><Link href="/#portfolio" className="hover:text-white transition-colors">Our Portfolio</Link></li>
              <li><Link href="/distinctions" className="hover:text-white transition-colors">Distinction Services</Link></li>
              <li><Link href="/courses" className="hover:text-white transition-colors">Photography Courses</Link></li>
              <li><Link href="/events" className="hover:text-white transition-colors">Latest Events</Link></li>
              <li><Link href="/camps" className="hover:text-white transition-colors">Camps</Link></li>
              <li><Link href="/distinguished" className="hover:text-white transition-colors">Distinguished Members</Link></li>
              <li><Link href="/behind-the-scenes" className="hover:text-white transition-colors">Behind the Scenes</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold uppercase tracking-widest mb-6 text-sm">Contact Us</h4>
            <ul className="space-y-4 text-zinc-500 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-1 w-4 h-4 text-white shrink-0" />
                <span>{SITE.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-white" />
                <span>{SITE.phone}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-white" />
                <span>{SITE.email}</span>
              </li>
            </ul>
            <button
              type="button"
              onClick={() => openRegister()}
              className="mt-8 mb-2 whitespace-nowrap inline-flex items-center justify-center px-8 py-3 text-sm font-bold tracking-widest uppercase transition-all duration-300 rounded-md bg-white text-black hover:bg-zinc-200"
            >
              Join Us <ArrowRight className="ml-2 w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="border-t border-zinc-900 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-zinc-600 uppercase tracking-wider">
          <p>© {new Date().getFullYear()} Indian Visual Arts Foundation. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-zinc-400">Privacy Policy</a>
            <a href="#" className="hover:text-zinc-400">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
