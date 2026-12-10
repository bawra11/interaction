import { Word } from "@/features/remix";
import { Shelf } from "./Shelf";
import css from "./Shelf.module.css";

/** The whole shelf with its sign above it: a page of its own, and the last thing on the life story. */
export function ToyRoom({ as: Main = "section", heading: Heading = "h2" }: { as?: "main" | "section"; heading?: "h1" | "h2" }) {
  return (
    <Main id="toys" className={`khata ${css.room}`}>
      <Heading className={css.title}><Word k="play.title">My toys. Wash your hands first.</Word></Heading>
      <p className={`hand ${css.intro}`}><Word k="play.intro">I built these ideas for real businesses, then rebuilt them from scratch so you could break them for free.</Word></p>
      <Shelf />
    </Main>
  );
}
