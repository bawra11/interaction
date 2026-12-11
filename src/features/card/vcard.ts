export type Me = { first: string; last: string; nickname: string; phone: string; email: string; web: string };

const safe = (s: string) => s.replace(/[\\,;]/g, "\\$&").replace(/\n/g, "\\n");

/** A contact, the way phones pass them to each other. */
export const vcard = ({ first, last, nickname, phone, email, web }: Me) =>
  ["BEGIN:VCARD", "VERSION:3.0", `N:${safe(last)};${safe(first)};;;`, `FN:${safe(first)} ${safe(last)}`, `NICKNAME:${safe(nickname)}`, `TEL;TYPE=CELL:${phone}`, `EMAIL:${email}`, `URL:${web}`, "END:VCARD"].join("\r\n");
