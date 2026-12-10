import type { Metadata } from "next";
import { Contact } from "@/features/contact";
import { Word } from "@/features/remix";
import { Shelf } from "@/features/shelf";
import { TopBar } from "@/features/site";
import css from "./play.module.css";

export const metadata: Metadata = { title: "Play" };

export default function PlayPage() {
  return (
    <>
      <TopBar />
      <main className={`khata ${css.play}`}>
        <h1 className={css.title}><Word k="play.title">My toys. Wash your hands first.</Word></h1>
        <p className={css.intro}><Word k="play.intro">I built these ideas for real businesses, then rebuilt them from scratch so you could break them for free.</Word></p>
        <Shelf />
      </main>
      <Contact />
    </>
  );
}
