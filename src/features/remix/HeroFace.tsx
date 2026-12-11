import type { Hero } from "./tokens";

const CURLS = [[27, 34, 8], [26, 25, 9], [33, 16, 10], [45, 11, 10], [58, 11, 10], [69, 17, 9], [74, 26, 8], [73, 35, 6], [40, 22, 8], [52, 21, 9], [63, 23, 8], [34, 27, 6]] as const;

/** The hero, drawn flat. Used in the panel and wherever 3D can't go. */
export function HeroFace({ hero }: { hero: Hero }) {
  const { gender, glasses, skin, hairColour: h, shirt } = hero, hair = { he: "curly", she: "long", they: "bun" }[gender], beard = gender === "he";
  return (
    <svg viewBox="0 0 100 100" aria-hidden>
      {hair === "long" && <path fill={h} d="M22 42a28 28 0 0 1 56 0v34q-28 10-56 0z" />}
      {hair === "bun" && <circle fill={h} cx="50" cy="9" r="9" />}
      <path fill={shirt} d="M12 100q0-23 38-23t38 23z" />
      <g fill="#fff8e6">{[22, 33, 67, 78].map((x) => <circle key={x} cx={x} cy={92} r="1.8" />)}</g>
      <path fill={skin} d="M41 64h18v15q-9 9-18 0z" /><path d="M43 74q7 4 14 0v5q-7 6-14 0z" opacity="0.14" />
      <ellipse fill={skin} cx="25" cy="48" rx="4.5" ry="6.5" /><ellipse fill={skin} cx="75" cy="48" rx="4.5" ry="6.5" />
      <path fill={skin} d="M50 14c17 0 25 12 25 28 0 17-9 34-25 34S25 59 25 42c0-16 8-28 25-28z" />
      {hair === "curly" && <g fill={h}>{CURLS.map(([x, y, r]) => <circle key={`${x} ${y}`} cx={x} cy={y} r={r} />)}</g>}
      {hair !== "curly" && <path fill={h} d="M23 44Q20 13 50 12t27 32Q70 30 58 27 38 27 23 44z" />}
      {[40, 60].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="46" rx="5.4" ry="4.6" fill="#fbfaf6" /><circle cx={x} cy="46" r="3.5" fill="#2b1d14" /><circle cx={x + 1.2} cy="44.800" r="1.1" fill="#fff" />
          <path d={`M${x - 5.6} 45q5.6-6.800 11.200 0`} fill="none" stroke="#14151d" strokeWidth="1.700" strokeLinecap="round" />
        </g>
      ))}
      <g fill="none" stroke={h} strokeWidth="3.6" strokeLinecap="round"><path d="M33 39q5-4.500 11-1.500" /><path d="M67 39q-5-4.500-11-1.500" /></g>
      <path d="M47 55q3 2.500 6 0" fill="none" stroke="#0000003d" strokeWidth="2" strokeLinecap="round" />
      {glasses && <g fill="none" stroke="#14151d" strokeWidth="2.4"><circle cx="40" cy="46" r="7.800" /><circle cx="60" cy="46" r="7.800" /><path d="M47.500 45q2.500-2 5 0" /></g>}
      {beard && (
        <>
          <path d="M28 55q4 20 22 20t22-20q0 23-22 23T28 55z" fill={h} opacity="0.2" />
          <path d="M42 63q4-3.500 8-2 4-1.500 8 2" fill="none" stroke={h} strokeWidth="2.200" strokeLinecap="round" />
          <path d="M47 70h6q5 1 5 5-2 6-8 6t-8-6q0-4 5-5z" fill={h} />
        </>
      )}
      <path d="M43 65.500q7 4.500 14 0" fill="none" stroke="#6d2f28" strokeWidth="2.200" strokeLinecap="round" />
    </svg>
  );
}
