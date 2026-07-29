"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { AboutAccordionItem } from "@/lib/types";

export function AboutAccordion({ items }: { items: AboutAccordionItem[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="divide-y divide-zinc-800">
      {items.map((item, idx) => {
        const isOpen = open === idx;
        return (
          <div key={item.id}>
            <button
              className="flex justify-between items-center w-full py-4 text-left group"
              onClick={() => setOpen(isOpen ? null : idx)}
            >
              <span
                className={`text-lg font-bold uppercase tracking-wider transition-colors ${
                  isOpen ? "text-white" : "text-zinc-500 group-hover:text-white"
                }`}
              >
                {item.title}
              </span>
              <ChevronDown
                className={`text-zinc-600 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ${
                isOpen ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <p className="text-zinc-500 text-sm leading-relaxed pb-4">{item.body}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
