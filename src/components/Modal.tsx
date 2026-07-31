"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  wide = false,
  size,
  closeOnEscape = true,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  wide?: boolean;
  /** default | wide (~3xl) | xl (~5xl) for detail layouts */
  size?: "default" | "wide" | "xl";
  closeOnEscape?: boolean;
}) {
  const titleId = useId();
  const [mounted, setMounted] = useState(false);
  const resolved = size ?? (wide ? "wide" : "default");
  const widthClass =
    resolved === "xl" ? "max-w-5xl" : resolved === "wide" ? "max-w-3xl" : "max-w-lg";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && closeOnEscape) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [closeOnEscape, open, onClose]);

  if (!mounted || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-6">
      <button
        type="button"
        aria-label="Close dialog backdrop"
        className="absolute inset-0 z-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative z-10 w-full ${widthClass} max-h-[92vh] overflow-hidden rounded-t-2xl sm:rounded-2xl border border-white/10 bg-zinc-950 shadow-2xl`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-zinc-900 bg-zinc-950/95 px-6 py-5 backdrop-blur">
          <div>
            <h2 id={titleId} className="text-xl font-bold uppercase tracking-wide text-white">
              {title}
            </h2>
            {subtitle && <p className="text-zinc-500 text-sm mt-1">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full border border-zinc-800 text-zinc-400 hover:text-white hover:border-white transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto max-h-[calc(92vh-5.5rem)] px-6 py-6">{children}</div>
      </div>
    </div>,
    document.body
  );
}
