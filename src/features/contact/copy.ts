export const PITCH = "Contact me first. Before the invoice it's a bullshit opinion. After, it's consulting.";

export const SERVICES = [
  { name: "Websites", line: "A place on the internet that nobody else can redesign on a Tuesday." },
  { name: "Apps", line: "Android and iPhone from one codebase. You only have to hear my opinions once." },
  { name: "Maintenance", line: "For when the lowest quote turns out to have been a deposit." },
  { name: "Product counselling", line: "I talk you out of features. It saves more than I cost, which annoys us both." },
];

// Written backwards so address-collecting bots don't find them in the page.
const flip = (s: string) => [...s].reverse().join("");
export const email = () => flip("moc.liamg@11arwab");
export const phone = () => flip("6605862098");
export const mailto = () => `mailto:${email()}`;
export const tel = () => `tel:+91${phone()}`;

export const STALK = [
  { name: "Instagram", url: "https://www.instagram.com/bawra11/" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/bawra11/" },
  { name: "Facebook", url: "https://www.facebook.com/bawra11" },
];
