"use client";

import { useState } from "react";
import { email, phone, PITCH, SERVICES } from "./copy";
import css from "./Contact.module.css";

export function Contact() {
  const [showNumber, setShowNumber] = useState(false);

  return (
    <footer id="hire" className={`khata ${css.contact}`}>
      <h2 className={css.pitch}>{PITCH}</h2>

      <dl className={css.services}>
        {SERVICES.map((s) => (
          <div key={s.name}>
            <dt>{s.name}</dt>
            <dd>{s.line}</dd>
          </div>
        ))}
      </dl>

      <div className={css.buttons}>
        <button className="ticket" data-tone="red" onClick={() => window.open(`https://wa.me/91${phone()}`, "_blank", "noopener")}>
          WhatsApp me
        </button>
        <button className="ticket" onClick={() => { location.href = `mailto:${email()}`; }}>
          Email me
        </button>
        {showNumber ? (
          <a className="ticket" data-tone="ink" href={`tel:+91${phone()}`}>+91 {phone()}</a>
        ) : (
          <button className="ticket" data-tone="ink" onClick={() => setShowNumber(true)}>Call me</button>
        )}
        <a className="ticket" data-tone="paper" href="https://www.instagram.com/bawra11/" target="_blank" rel="noopener noreferrer">
          Stalk me
        </a>
      </div>
    </footer>
  );
}
