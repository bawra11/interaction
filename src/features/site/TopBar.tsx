import Link from "next/link";
import css from "./TopBar.module.css";

/** The destination board on the front of Bus No. 11. */
export function TopBar({ children }: { children?: React.ReactNode }) {
  return (
    <header className={css.bar}>
      <Link href="/" className={css.board} aria-label="baWra, home">
        <span className={css.route} aria-hidden>11</span>
        <span className={css.name}>baWra</span>
      </Link>
      <nav className={css.links}>
        {children ?? <Link href="/play/" className={css.link}>Play</Link>}
        <a href="#hire" className={css.hire}>Hire me</a>
      </nav>
    </header>
  );
}
