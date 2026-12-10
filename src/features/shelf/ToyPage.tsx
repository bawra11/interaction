import Link from "next/link";
import { Contact } from "@/features/contact";
import { Word } from "@/features/remix";
import { TopBar } from "@/features/site";
import { DEMOS } from "./demos";
import css from "./ToyPage.module.css";

/** The frame around every toy: its name, the way back, and the way to hire me. */
export function ToyPage({ slug, children }: { slug: string; children: React.ReactNode }) {
  const toy = DEMOS.find((d) => d.slug === slug)!;
  return (
    <>
      <TopBar><Link href="/play/"><Word k="toy.back">All my toys</Word></Link></TopBar>
      <main style={{ "--toy": toy.colour } as React.CSSProperties}>
        <div className={`khata ${css.head}`}>
          <h1 className={css.title}><Word k={`toy.${slug}`}>{toy.name}</Word></h1>
          <p className={`hand ${css.hook}`}><Word k={`toy.${slug}.hook`}>{toy.hook}</Word></p>
        </div>
        {children}
      </main>
      <Contact />
    </>
  );
}

export const toyTitle = (slug: string) => DEMOS.find((d) => d.slug === slug)!.name;
