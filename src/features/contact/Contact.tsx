"use client";

import { useState } from "react";
import { Word } from "@/features/remix";
import { email, phone, PITCH, SERVICES } from "./copy";
import css from "./Contact.module.css";

export function Contact() {
  const [showNumber, setShowNumber] = useState(false);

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
        <button className="ticket" onClick={() => { location.href = `mailto:${email()}`; }}>
          <Word k="hire.email">Email me</Word>
        </button>
        {showNumber ? (
          <a className="ticket" data-tone="ink" href={`tel:+91${phone()}`}>+91 {phone()}</a>
        ) : (
          <button className="ticket" data-tone="ink" onClick={() => setShowNumber(true)}><Word k="hire.call">Call me</Word></button>
        )}
        <a className="ticket" data-tone="paper" href="https://www.instagram.com/bawra11/" target="_blank" rel="noopener noreferrer">
          <Word k="hire.instagram">Instagram, for due diligence</Word>
        </a>
      </div>
    </footer>
  );
}
