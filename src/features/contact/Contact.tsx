"use client";

import { useState } from "react";
import { Word } from "@/features/remix";
import { email, mailto, phone, tel, PITCH, SERVICES, STALK } from "./copy";
import css from "./Contact.module.css";

type Kind = "email" | "phone";

const NOTE = {
  email: "Copied to your clipboard too, in case your mail app sulks.",
  phone: "Copied to your clipboard too, for when this device can't make calls.",
};

// Copy first, inside the click, then hand over to the mail app or dialler.
// A device with no app for the link just stays on the page, with it on show.
function reach(text: string, href: string) {
  navigator.clipboard?.writeText(text).catch(() => {});
  location.href = href;
}

export function Contact() {
  const [shown, setShown] = useState<Kind[]>([]); // revealed so far, latest last
  const [stalk, setStalk] = useState(false);
  const show = (k: Kind) => setShown((s) => [...s.filter((x) => x !== k), k]);
  const last = shown.at(-1);

  return (
    <footer id="hire" className={`khata ${css.contact}`}>
      <h2 className={css.pitch}><Word k="hire.pitch">{PITCH}</Word></h2>

      <dl className={css.services}>
        {SERVICES.map((s) => (
          <div key={s.name}>
            <dt><Word k={`hire.${s.name}`}>{s.name}</Word></dt>
            <dd className="hand"><Word k={`hire.${s.name}.line`}>{s.line}</Word></dd>
          </div>
        ))}
      </dl>

      <div className={css.buttons}>
        <button className="ticket" data-tone="red" onClick={() => window.open(`https://wa.me/91${phone()}`, "_blank", "noopener")}>
          <Word k="hire.whatsapp">WhatsApp me</Word>
        </button>
        <button className="ticket" onClick={() => { show("email"); reach(email(), mailto()); }}>
          {shown.includes("email") ? email() : <Word k="hire.email">Email me</Word>}
        </button>
        <button className="ticket" data-tone="ink" onClick={() => { show("phone"); reach(`+91${phone()}`, tel()); }}>
          {shown.includes("phone") ? `+91 ${phone()}` : <Word k="hire.call">Call me</Word>}
        </button>
        {stalk ? (
          STALK.map((s) => (
            <a key={s.name} className="ticket" data-tone="paper" href={s.url} target="_blank" rel="noopener noreferrer">
              <Word k={`hire.stalk.${s.name.toLowerCase()}`}>{s.name}</Word>
            </a>
          ))
        ) : (
          <button className="ticket" data-tone="paper" onClick={() => setStalk(true)}>
            <Word k="hire.instagram">Stalk me</Word>
          </button>
        )}
      </div>
      <p className={`hand ${css.note}`} aria-live="polite">{last ? NOTE[last] : ""}</p>
    </footer>
  );
}
