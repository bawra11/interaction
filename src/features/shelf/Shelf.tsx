import Link from "next/link";
import { DEMOS } from "./demos";
import { ToyBox } from "./ToyBox";
import css from "./Shelf.module.css";

export function Shelf() {
  return (
    <ul className={css.shelf}>
      {DEMOS.map((demo) => (
        <li key={demo.slug}>
          {demo.ready ? (
            <Link href={`/play/${demo.slug}/`} className={css.link}><ToyBox demo={demo} /></Link>
          ) : (
            <div className={css.notReady}><ToyBox demo={demo} /></div>
          )}
        </li>
      ))}
    </ul>
  );
}
