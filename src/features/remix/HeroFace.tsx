import type { Hero } from "./tokens";

/** The hero, drawn flat. Used in the panel and wherever 3D can't go. */
export function HeroFace({ hero }: { hero: Hero }) {
  const { hair, glasses, beard, skin, hairColour: h, shirt } = hero;
  return (
    <svg viewBox="0 0 100 100" aria-hidden>
      {hair === "long" && <path fill={h} d="M22 42a28 28 0 0 1 56 0v34q-28 10-56 0z" />}
      {hair === "bun" && <circle fill={h} cx="50" cy="10" r="10" />}
      <path fill={shirt} d="M14 100q0-28 36-28t36 28z" />
      <path fill={skin} d="M42 62h16v14q-8 6-16 0z" />
      <circle fill={skin} cx="25" cy="46" r="5" /><circle fill={skin} cx="75" cy="46" r="5" />
      <circle fill={skin} cx="50" cy="43" r="25" />
      {beard && <path fill={h} d="M25 45q2 4 6 5 6 4 19 2 13 2 19-2 4-1 6-5 2 27-25 27T25 45z" />}
      {hair === "curly" && <g fill={h}>{[[27, 30], [33, 20], [43, 14], [55, 14], [66, 19], [73, 30], [50, 22], [38, 25], [62, 25]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="9.5" />)}</g>}
      {(hair === "short" || hair === "bun" || hair === "long") && <path fill={h} d="M23 42Q20 15 50 14t27 28Q70 30 58 28 38 28 23 42z" />}
      <circle cx="41" cy="43" r="2.6" fill="#14151d" /><circle cx="59" cy="43" r="2.6" fill="#14151d" />
      {glasses && <g fill="none" stroke="#14151d" strokeWidth="2.4"><circle cx="41" cy="43" r="7.5" /><circle cx="59" cy="43" r="7.5" /><path d="M48.5 42q1.500-1.500 3 0" /></g>}
      <path d="M43 57q7 6 14 0" fill="none" stroke={beard ? "#f4e8df" : "#14151d"} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
