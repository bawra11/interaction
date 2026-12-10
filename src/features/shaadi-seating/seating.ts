export const TABLES = 4, SEATS = 6;
export type Guest = { id: string; name: string; face: string };
export type Grudge = { a: string; b: string; why: string };
/** Who sits where: seats 0 to 5 are table 1, 6 to 11 table 2, and so on. */
export type Seating = string[];

export const GUESTS: Guest[] = [
  { id: "dj", name: "The DJ", face: "🎧" },
  { id: "baby", name: "The Baby", face: "🍼" },
  { id: "neighbour", name: "The Neighbour", face: "📢" },
  { id: "landlord", name: "The Landlord", face: "🔑" },
  { id: "tenant", name: "The Tenant", face: "📦" },
  { id: "intern", name: "The Intern", face: "☕" },
  { id: "lender", name: "Lent Money", face: "💸" },
  { id: "borrower", name: "Owes Money", face: "🙈" },
  { id: "crypto", name: "Crypto Cousin", face: "🪙" },
  { id: "coach", name: "The Life Coach", face: "🌅" },
  { id: "insurance", name: "Insurance Agent", face: "☂️" },
  { id: "ex", name: "The Ex", face: "💔" },
  { id: "drone", name: "Drone Pilot", face: "🚁" },
  { id: "photographer", name: "Photographer", face: "📸" },
  { id: "poet", name: "The Poet", face: "📜" },
  { id: "critic", name: "Buffet Critic", face: "🍛" },
  { id: "designer", name: "The Designer", face: "🎨" },
  { id: "dieter", name: "On a Diet", face: "🥗" },
  { id: "topper", name: "School Topper", face: "🏅" },
  { id: "backbencher", name: "Backbencher", face: "🪑" },
  { id: "forwarder", name: "Sends Forwards", face: "📱" },
  { id: "checker", name: "Fact Checker", face: "🔍" },
  { id: "boss", name: "The Boss", face: "💼" },
  { id: "client", name: "The Client", face: "🧾" },
];

export const GRUDGES: Grudge[] = [
  { a: "lender", b: "borrower", why: "It was 2019. It was \"till Friday\"." },
  { a: "designer", b: "client", why: "\"Make the logo bigger.\" Nineteen times." },
  { a: "dj", b: "baby", why: "One drops the beat. One had just fallen asleep." },
  { a: "dj", b: "neighbour", why: "Called the police on the DJ. Is now at the wedding." },
  { a: "baby", b: "neighbour", why: "Screaming at 3 am. The neighbour, not the baby." },
  { a: "landlord", b: "dj", why: "No music after ten. It's in the agreement." },
  { a: "landlord", b: "tenant", why: "The deposit. It's always the deposit." },
  { a: "boss", b: "intern", why: "The intern called in sick today." },
  { a: "boss", b: "client", why: "They're on a call with each other. Right now. On mute." },
  { a: "crypto", b: "lender", why: "Wants a small bridge loan. Again." },
  { a: "crypto", b: "borrower", why: "Guess where Friday's money went." },
  { a: "crypto", b: "coach", why: "Each is sure the other one's a scam. Both are right." },
  { a: "insurance", b: "coach", why: "One sells calm, one sells panic. Same customer." },
  { a: "insurance", b: "ex", why: "Sold the ex a couple's plan." },
  { a: "ex", b: "photographer", why: "Posed for every photo. Got cropped from every photo." },
  { a: "ex", b: "poet", why: "The poem's about the ex. All forty verses." },
  { a: "poet", b: "critic", why: "Two stars. Too long, too salty." },
  { a: "poet", b: "drone", why: "Nothing rhymes with a propeller." },
  { a: "drone", b: "photographer", why: "There's a drone in every single photo." },
  { a: "designer", b: "photographer", why: "Put a sepia filter on it. Sepia." },
  { a: "critic", b: "dieter", why: "\"Just one bite\" is how it always starts." },
  { a: "topper", b: "backbencher", why: "One copied. One never shut up about it." },
  { a: "topper", b: "checker", why: "Corrected each other's corrections." },
  { a: "forwarder", b: "checker", why: "Forwarded as received. Destroyed as received." },
];

/** Where everybody plonked themselves down: nearly every fight at once. */
export const START: Seating = GUESTS.map((g) => g.id);
/** One way to keep the peace. There are plenty more. */
export const ANSWER: Seating = [
  "crypto", "client", "neighbour", "photographer", "tenant", "intern",
  "lender", "backbencher", "dj", "coach", "critic", "ex",
  "checker", "landlord", "poet", "insurance", "designer", "dieter",
  "topper", "borrower", "forwarder", "drone", "boss", "baby",
];

export const tableOf = (s: Seating, id: string) => Math.floor(s.indexOf(id) / SEATS);
export const grudgesOf = (id: string) => GRUDGES.filter((g) => g.a === id || g.b === id);
export const fights = (s: Seating) => GRUDGES.filter((g) => tableOf(s, g.a) === tableOf(s, g.b));

export const swap = (s: Seating, a: string, b: string): Seating => s.map((id) => (id === a ? b : id === b ? a : id));

/** The best single swap. If no swap helps, one that brings the stored answer nearer. Null when there's peace. */
export function hint(s: Seating): [string, string] | null {
  const now = fights(s).length;
  if (!now) return null;
  let best: [string, string] | null = null, least = now, nearer: [string, string] | null = null, cost = Infinity;
  for (let i = 0; i < s.length; i++)
    for (let j = i + 1; j < s.length; j++) {
      if (Math.floor(i / SEATS) === Math.floor(j / SEATS)) continue;
      const left = fights(swap(s, s[i], s[j])).length;
      if (left < least) { least = left; best = [s[i], s[j]]; }
      const home = (id: string, seat: number) => tableOf(ANSWER, id) === Math.floor(seat / SEATS);
      const gain = +home(s[i], j) + +home(s[j], i) - +home(s[i], i) - +home(s[j], j);
      if (gain > 0 && left < cost) { cost = left; nearer = [s[i], s[j]]; }
    }
  return best ?? nearer;
}
