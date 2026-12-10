export const PITCH = "Contact me first. I'll share my bullshit opinion, then charge you for it.";

export const SERVICES = [
  { name: "Websites", line: "So people stop thinking your Facebook page is a website." },
  { name: "Apps", line: "One codebase, every phone. Yes, even the overpriced ones." },
  { name: "Maintenance", line: "I fix what the cheap guy built." },
  { name: "Product counselling", line: "You pay me. I say no. You thank me next year." },
];

// Written backwards so address-collecting bots don't find them in the page.
const flip = (s: string) => [...s].reverse().join("");
export const email = () => flip("moc.liamg@11arwab");
export const phone = () => flip("6605862098");
