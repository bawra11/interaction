/** What Quality Assurance says when you find them. Posto is the soft one. Sorse is the other one. */
export function catSays(cat: "posto" | "sorse", fresh: boolean, n: number, all: number) {
  if (!fresh) return cat === "posto" ? "Posto has already forgiven you." : "Sorse remembers.";
  if (n === all) return `${all} out of ${all}. Most people stop at three. Posto is proud. Sorse suspects a script.`;
  if (n === 1) return cat === "posto" ? `You found Posto, the gentle half of Quality Assurance. The other half has seen you. 1 of ${all}.` : `You found Sorse, the strict half of Quality Assurance. Posto would have let it ship. 1 of ${all}.`;
  return cat === "posto" ? `Posto approved this without reading it. ${n} of ${all}.` : `Sorse has one small note, and it's you. ${n} of ${all}.`;
}
