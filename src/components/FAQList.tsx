"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/lib/types";

export function FAQList({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="divide-y divide-zinc-900">
      {items.map((faq, idx) => {
        const isOpen = open === idx;
        return (
          <div key={faq.id}>
            <button
              className="w-full flex justify-between items-center py-3 text-left gap-4"
              onClick={() => setOpen(isOpen ? null : idx)}
            >
              <span className="text-sm font-bold tracking-wider text-zinc-200">{faq.question}</span>
              <ChevronDown className={`shrink-0 text-zinc-500 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>
            <div className={`overflow-hidden transition-all duration-300 ${isOpen ? "max-h-40 pb-4" : "max-h-0"}`}>
              <p className="text-zinc-500 text-sm leading-relaxed">{faq.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
