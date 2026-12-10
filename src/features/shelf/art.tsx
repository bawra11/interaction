/** One drawing per toy, on a 120 x 120 board. Two inks only, so any box colour works. */
const ink = "#16205c";
const paper = "#fff";
const line = { fill: "none", stroke: ink, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const ART: Record<string, React.ReactNode> = {
  "kitchen-rush": (
    <>
      <path d="M22 64h62a31 31 0 0 1-62 0Z" fill={ink} />
      <path d="M84 70h26" {...line} strokeWidth={8} />
      <path d="M38 50c-8-10 6-14 0-26M56 46c-8-11 6-15 0-30M74 50c-8-10 6-14 0-26" {...line} stroke={paper} />
      <path d="M30 106h48" {...line} />
    </>
  ),
  "taste-test": (
    <>
      <path d="M18 44c24-20 60-20 84 0-6 34-22 46-42 46S24 78 18 44Z" fill={ink} />
      <path d="M44 62h32v26a16 16 0 0 1-32 0Z" fill={paper} />
      <path d="M60 66v22" {...line} />
      <path d="M30 46c20-8 40-8 60 0" {...line} stroke={paper} strokeWidth={7} />
    </>
  ),
  "pretty-menu": (
    <>
      <path d="M22 20h48v82l-8-6-8 6-8-6-8 6-8-6-8 6Z" fill={paper} />
      <path d="M32 36h28M32 50h18M32 64h24" {...line} />
      <path d="m88 22 5 13 13 5-13 5-5 13-5-13-13-5 13-5Z" fill={ink} />
    </>
  ),
  "ruin-my-design": (
    <>
      <path d="m26 30 62-12 12 62-62 12Z" {...line} fill={paper} />
      <path d="m40 70 12-22 12 14 8-8 12 14" {...line} />
      <path d="M60 18V6M18 104h84" {...line} />
      <circle cx="76" cy="38" r="6" fill={ink} />
    </>
  ),
  "receipt-press": (
    <>
      <path d="M36 12h48v52H36Z" fill={paper} />
      <path d="M46 26h28M46 38h18M46 50h24" {...line} strokeWidth={4} />
      <rect x="18" y="58" width="84" height="46" rx="10" fill={ink} />
      <path d="M30 72h60" {...line} stroke={paper} strokeWidth={6} />
      <circle cx="88" cy="90" r="5" fill={paper} />
    </>
  ),
  "overnight-success": (
    <>
      <path d="m60 8 14 32 34 3-26 23 8 34-30-18-30 18 8-34L12 43l34-3Z" fill={paper} />
      <path d="M40 60h18v8a9 9 0 0 1-18 0ZM62 60h18v8a9 9 0 0 1-18 0Z" fill={ink} />
      <path d="M36 60h48" {...line} />
    </>
  ),
  "shaadi-seating": (
    <>
      <circle cx="60" cy="60" r="26" fill={paper} />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle key={a} cx={60 + 44 * Math.cos((a * Math.PI) / 180)} cy={60 + 44 * Math.sin((a * Math.PI) / 180)} r="9" fill={ink} />
      ))}
      <path d="m66 44-14 14h16L54 76" {...line} />
    </>
  ),
  roast: (
    <>
      <rect x="12" y="22" width="96" height="70" rx="8" fill={ink} />
      <path d="m28 44 12 10-12 10M50 68h22" {...line} stroke={paper} />
      <path d="M84 24c14-14-2-18 4-22 14 6 20 22 8 30" {...line} />
    </>
  ),
};
