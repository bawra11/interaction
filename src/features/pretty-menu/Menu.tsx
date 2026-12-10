import { Bodoni_Moda, Galada } from "next/font/google";
import type { Look, Section } from "./parse";
import css from "./Menu.module.css";

const fine = Bodoni_Moda({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-fine", preload: false });
const adda = Galada({ subsets: ["latin", "bengali"], weight: "400", variable: "--font-adda", preload: false });

/** One menu, four personalities. */
export function Menu({ name, sections, look }: { name: string; sections: Section[]; look: Look }) {
  return (
    <article className={`${css.menu} ${fine.variable} ${adda.variable}`} data-look={look}>
      <header className={css.top}><h2>{name.trim() || "Nameless Eatery"}</h2></header>
      {sections.map((s, n) => (
        <section key={n}>
          {s.name && <h3>{s.name}</h3>}
          <ul>
            {s.items.map((d, i) => (
              <li key={i}>
                <i className={css.dot} data-veg={d.veg} role="img" aria-label={d.veg ? "Veg" : "Non-veg"} />
                <span className={css.dish}>{d.name}</span>
                <span className={css.price}>{d.price.length === 2 ? <>{rupees(d.price[0])} <small>half</small> {rupees(d.price[1])} <small>full</small></> : rupees(d.price[0])}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </article>
  );
}

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
