/** What Quality Assurance says when you find them. Posto is the soft one. Sorse is the other one. */
export function catSays(cat: "posto" | "sorse", fresh: boolean, n: number, all: number) {
  if (!fresh) return cat === "posto" ? "Posto has already forgiven you." : "Sorse has already judged you.";
  if (n === all) return `${all} out of ${all}. Posto loves you. Sorse will allow it. I like you too. We won't say it twice.`;
  if (n === 1) return cat === "posto" ? `You found Posto, the soft half of Quality Assurance. Sorse is the other half. 1 of ${all}.` : `You found Sorse, the fierce half of Quality Assurance. Posto apologises. 1 of ${all}.`;
  return cat === "posto" ? `Posto approves. Posto approves everything. ${n} of ${all}.` : `Sorse has notes. All of them hurt. ${n} of ${all}.`;
}
