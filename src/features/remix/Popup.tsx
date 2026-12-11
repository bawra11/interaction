"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import css from "./Popup.module.css";

/** A window at the side, out of the way of whatever was clicked; a sheet from the bottom on a phone. Click elsewhere, or press Escape, and it's gone. */
export function Popup({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const from = document.activeElement as HTMLElement | null;
    if (!box.current!.contains(from)) box.current!.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) onClose(); };
    addEventListener("keydown", key); addEventListener("pointerdown", away, true);
    return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", away, true); if (from?.isConnected) from.focus({ preventScroll: true }); };
  }, [onClose]);

  return createPortal(
    <div ref={box} className={css.popup} data-editor role="dialog" aria-label={title} tabIndex={-1}>
      <div className={css.top}><h2>{title}</h2><button className={css.close} onClick={onClose} aria-label="Close">×</button></div>
      <div className={css.body}>{children}</div>
    </div>,
    document.body,
  );
}
