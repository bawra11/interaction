"use client";

import Link from "next/link";
import { useRemix, Word } from "@/features/remix";
import css from "./TopBar.module.css";

/** The destination board on the front of Bus No. 11. */
export function TopBar({ children }: { children?: React.ReactNode }) {
  const { bus, name } = useRemix();
  return (
    <header className={css.bar}>
      <Link href="/" className={css.board} aria-label={`${name}, home`}>
        <span className={css.route} aria-hidden>{bus.number}</span>
        <span className={css.name}>{name}</span>
      </Link>
      <nav className={css.links}>
        {children ?? <Link href="/play/"><Word k="top.play">Play</Word></Link>}
        <a href="#hire" className={css.hire}><Word k="top.hire">Hire me</Word></a>
      </nav>
    </header>
  );
}
