export const DIALECTS = [
  { id: "git", name: "Git" }, { id: "sql", name: "SQL" }, { id: "http", name: "HTTP" },
  { id: "css", name: "CSS" }, { id: "physics", name: "Physics" }, { id: "civil", name: "Civil engineering" },
] as const;
export const LANGUAGES = [{ id: "english", name: "English" }, { id: "bengali", name: "Bengali" }, { id: "hindi", name: "Hindi" }] as const;
export type Dialect = (typeof DIALECTS)[number]["id"];
export type Language = (typeof LANGUAGES)[number]["id"];

/** Ideas and plans get roasted. People, faith, caste, gender, looks and regions do not. */
export const ROASTS: Record<Language, Record<Dialect, string[]>> = {
  english: {
    git: [
      "Your idea forked somebody else's and kept the bugs.",
      "I ran git blame. It's all you.",
      "Commits: final, final2, final_pls_work. That's not a history. That's a cry for help.",
      "You force-pushed this. Nobody has pulled.",
    ],
    sql: [
      "SELECT * FROM your_ideas WHERE original = true. 0 rows.",
      "Your customers are a LEFT JOIN. All of you, and NULL on the right.",
      "SELECT market_size FROM your_deck. Error: division by hope.",
      "EXPLAIN your_plan. Full scan, no index, no plan.",
    ],
    http: [
      "204 No Content. I read the whole plan.",
      "429 Too Many Requests. All of them for money.",
      "402 Payment Required. Which is where your plan stops having answers.",
      "302 Found. By somebody else, in 2014.",
    ],
    css: [
      "You marked everything !important. Now nothing is.",
      "z-index: 9999 and still nobody can see the point.",
      "Your idea is position: absolute. Reality is overflow: hidden.",
      "opacity: 0.1. That's how clear the plan is.",
    ],
    physics: [
      "Frictionless, in a vacuum, with spherical customers, it works.",
      "Your growth curve obeys gravity. You've drawn it upside down.",
      "So dense that nothing bright can escape it.",
      "You've broken thermodynamics: all heat, no work.",
    ],
    civil: [
      "It's a cantilever. Everything hangs off one co-founder.",
      "Load-bearing buzzwords detected. Don't remove any.",
      "You've drawn the penthouse. Where's the ground?",
      "The soil report came back. Even the mud said no.",
    ],
  },
  bengali: {
    git: [
      "Tor branch merge korte giye Git nijei resign dilo.",
      "git blame chalalam. Shudhu tor naam beroche.",
      "Eto conflict to East Bengal-Mohun Bagan match-eo hoy na.",
      "Commit korechis onek. Kaaj korbi kobe?",
    ],
    sql: [
      "SELECT buddhi FROM tor_idea. 0 rows.",
      "WHERE labh > 0 dilam. Database ekhono haschhe.",
      "Tor idea ta NULL. Zero holeo ekta hishab thakto.",
      "Customer table faanka. Pitch deck-e 64 ta slide.",
    ],
    http: [
      "404. Idea peyechi, jukti pelam na.",
      "200 OK bolechi. Shudhu bhodrota kore.",
      "503. Server tor idea pore bhaat-ghum dite geche.",
      "429. Eto bhul ek shonge neoa jachhe na.",
    ],
    css: [
      "Tor idea ta display: none-ei bhalo chilo.",
      "Margin shudhu website-e diyechis. Byabshay bhule gechis.",
      "Shob kichu center-e. Shudhu jukti ta baire.",
      "Padding eto, ashol kotha ta khuje pelam na.",
    ],
    physics: [
      "Potential prochur. Kaaj shunno Joule.",
      "Newton-er prothom shutro: thela na dile tui norbi na.",
      "Tor idea ta black hole. Taka dhoke, beroy na.",
      "Alor cheye druto chole. Tai keu dekhte paay na.",
    ],
    civil: [
      "Bhit noroborre, naam diyechis Tower.",
      "Cement-er jaygay confidence dhelechis.",
      "Naksha darun. Jomi ta kar?",
      "Howrah Bridge-e nut-bolt nei, tobu dariye ache. Tor idea-te shob ache, tobu porche.",
    ],
  },
  hindi: {
    git: [
      "Bhai, tera logic dekh ke compiler ne VRS le liya.",
      "git blame chalaya. Sirf tera naam aaya.",
      "Tera branch aur asliyat kabhi merge nahi hone wale.",
      "Itne conflict toh society ki meeting mein bhi nahi hote.",
    ],
    sql: [
      "SELECT dimaag FROM tera_idea. 0 rows.",
      "WHERE profit > 0 lagaya. Database hans raha hai.",
      "Tera idea zero bhi nahi hai. NULL hai.",
      "Customer table khaali hai, par pitch deck 64 slide ka.",
    ],
    http: [
      "404. Idea mila, market nahi mila.",
      "200 OK bola, sirf teri izzat rakhne ke liye.",
      "503. Server ne idea padha aur chutti pe chala gaya.",
      "408 Timeout. Point pe aate aate shaam ho gayi.",
    ],
    css: [
      "Tera idea display: none hi theek tha.",
      "Margin website mein daala, business mein bhool gaya.",
      "Sab kuch center mein hai, bas focus nahi.",
      "Float karne chala tha, doob gaya.",
    ],
    physics: [
      "Potential full. Kaam zero Joule.",
      "Newton ka pehla niyam: jab tak dhakka nahi, tab tak startup nahi.",
      "Escape velocity wahi hai jis speed se investor bhaaga.",
      "Garmi bahut hai, kaam kuch nahi.",
    ],
    civil: [
      "Neev kamzor hai, par naam Tower rakha hai.",
      "Cement ki jagah confidence bhara hai.",
      "Naksha chakachak, zameen kisi aur ki.",
      "Itna jhol hai ki pul udghatan se pehle hi gir gaya.",
    ],
  },
};

/** The four ideas I hear every week. */
const HEARD_IT: [RegExp, string][] = [
  [/\b(ai|gpt|llm|chat ?bot)\b/i, "So, a chatbot. You took a whole sentence to avoid the word."],
  [/\b(uber|ola|airbnb|netflix|tinder|zomato|swiggy|blinkit)\b/i, "You've taken somebody else's company and changed the noun. That's grammar, not a business."],
  [/\b(blockchain|crypto|web3|nfts?|metaverse)\b/i, "In 2021 this was a wonderful idea, for about nine people."],
  [/\bapps?\b/i, "An app. My neighbour's fridge has four, and it only has to keep things cold."],
];

/** `last` is the line just used, which must not come again. `fresh` means this idea hasn't been sent before. */
export function roast(idea: string, dialect: Dialect, language: Language, last: string | null, fresh = last === null): string {
  const first = !idea.trim() ? "400 Bad Request. You sent nothing. Finally, an honest pitch."
    : language === "english" ? HEARD_IT.find(([re]) => re.test(idea))?.[1] : undefined;
  if (fresh && first && first !== last) return first;
  const pool = ROASTS[language][dialect].filter((r) => r !== last);
  return pool[Math.floor(Math.random() * pool.length)];
}
