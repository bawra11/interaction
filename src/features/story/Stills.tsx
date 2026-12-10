"use client";

import { Word } from "@/features/remix";
import { STOPS } from "./copy";
import css from "./Story.module.css";

/** The same eleven stops as pictures, for phones without 3D and people who prefer things to sit still. */
export function Stills() {
  return (
    <ol className={css.stills}>
      {STOPS.map((s, i) => (
        <li key={s.name}>
          <img src={`/story/${i + 1}.jpg`} alt="" width={1000} height={760} loading={i ? "lazy" : "eager"} />
          <div>
            <p className={css.stop}><b>{i + 1}</b> <Word k={`stop${i + 1}.name`}>{s.name}</Word></p>
            <h2 className={css.line} data-long={s.line.length > 55 || undefined}><Word k={`stop${i + 1}.line`}>{s.line}</Word></h2>
          </div>
        </li>
      ))}
    </ol>
  );
}
