"use client";

import Link from "next/link";
import { Instagram, Facebook, MapPin, Phone, Mail } from "lucide-react";
import { PAGE_COPY, IMAGES } from "@/lib/content";
import { SITE } from "@/lib/data/seed";

export function Footer() {
  const { footer } = PAGE_COPY;

  return (
    <footer id="contact" className="bg-black pt-24 pb-12 border-t border-zinc-900">
      <div className="container mx-auto px-6">
        <div className="flex flex-wrap lg:flex-nowrap justify-between gap-8 lg:gap-12 mb-20">
          <div className="w-[calc(50%-1rem)] lg:w-auto lg:max-w-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={IMAGES.logo}
              alt={footer.logoAlt}
              className="h-12 w-auto object-contain mb-6 opacity-50"
            />
            <p className="text-zinc-500 text-sm leading-relaxed mb-6 whitespace-pre-line">
              {footer.tagline}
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

          <div className="w-[calc(50%-1rem)] lg:w-auto lg:max-w-sm lg:order-3">
            <h4 className="text-white font-bold uppercase tracking-widest mb-6 text-sm">{footer.contactHeading}</h4>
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
          </div>

          <div className="w-full lg:w-auto lg:order-2">
            <h4 className="text-white font-bold uppercase tracking-widest mb-6 text-sm">{footer.exploreHeading}</h4>
            <ul className="space-y-3 text-zinc-500 text-sm">
              {footer.exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-zinc-900 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-zinc-600 uppercase tracking-wider">
          <p>
            © {new Date().getFullYear()} {footer.rightsSuffix}
          </p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-zinc-400">
              {footer.privacy}
            </a>
            <a href="#" className="hover:text-zinc-400">
              {footer.terms}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
