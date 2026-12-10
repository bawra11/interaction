import { Word } from "@/features/remix";
import { ART } from "./art";
import type { Demo } from "./demos";
import css from "./Shelf.module.css";

/** The face of one toy box. Ruin My Design reuses it, so size and colour come from CSS variables. */
export function ToyBox({ demo }: { demo: Demo }) {
  return (
    <div className={css.box} style={{ "--toy": demo.colour } as React.CSSProperties}>
      <svg className={css.art} viewBox="0 0 120 120" aria-hidden>{ART[demo.slug]}</svg>
      <div className={css.label}>
        <h2 className={css.name}><Word k={`toy.${demo.slug}`}>{demo.name}</Word></h2>
        <p className={css.hook}><Word k={`toy.${demo.slug}.hook`}>{demo.ready ? demo.hook : "Still in the box. Come back soon."}</Word></p>
      </div>
    </div>
  );
}
