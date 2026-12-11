"use client";

import Link from "next/link";
import { lettered, nameParts, useRemix, Word } from "@/features/remix";
import css from "./TopBar.module.css";

/** The destination board on the front of the bus. */
export function TopBar({ children }: { children?: React.ReactNode }) {
  const { name } = useRemix(), [word, number] = nameParts(name);
  return (
    <header className={css.bar}>
      <Link href="/" className={css.board} aria-label={`${name}, home`}>
        {word && <span>{lettered(word)}</span>}
        {number && <span className={css.number}>{number}</span>}
      </Link>
      <nav className={css.links}>
        {children ?? <Link href="/play/"><Word k="top.play">Play</Word></Link>}
        <Link href="#hire" className={css.hire}><Word k="top.hire">Hire me</Word></Link>
      </nav>
    </header>
  );
}
