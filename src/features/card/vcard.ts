export type Me = { name: string; phone: string; email: string; web: string };

const safe = (s: string) => s.replace(/[\\,;]/g, "\\$&").replace(/\n/g, "\\n");

/** A contact, the way phones pass them to each other. */
export const vcard = ({ name, phone, email, web }: Me) =>
  ["BEGIN:VCARD", "VERSION:3.0", `N:${safe(name)};;;;`, `FN:${safe(name)}`, `TEL;TYPE=CELL:${phone}`, `EMAIL:${email}`, `URL:${web}`, "END:VCARD"].join("\r\n");
