"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Word } from "@/features/remix";
import { play, type Sound } from "@/features/sound";
import { easing } from "./spring";
import css from "./CandyShop.module.css";

const COLOURS = ["#d7263d", "#f9c80e", "#12b3c4", "#7a5cff", "#1d9a5b", "#ff7a1a"];
const around = (n: number) => Array.from({ length: n }, (_, i) => i);
/** The same scatter every time, so the server and the browser agree on it. */
const scatter = (i: number, salt: number) => { const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return Math.round((s - Math.floor(s)) * 100) / 100; };
const bits = (n: number, far: number) => around(n).map((i) => <i key={i} style={{ "--x": `${((scatter(i, 1) - 0.5) * far).toFixed(2)}rem`, "--y": `${(-scatter(i, 2) * far * 0.55).toFixed(2)}rem`, "--r": `${Math.round(scatter(i, 3) * 900 - 450)}deg`, background: COLOURS[i % COLOURS.length] } as CSSProperties} />);

type Candy = { id: string; name: string; use: string; sound: Sound; /** What's on the tray: `n` counts the licks, `on` flips with each. */ show: (n: number, on: boolean) => ReactNode };
const CANDIES: Candy[] = [
  { id: "cart", name: "The flying cart", use: "So they feel the money leave.", sound: "pop", show: (n) => <><span className={css.item} /><svg className={css.basket} viewBox="0 0 48 44"><path d="M2 5h8l6 24h22l6-17H13" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" /><circle cx="19" cy="38" r="4" fill="currentColor" /><circle cx="35" cy="38" r="4" fill="currentColor" /></svg><b className={css.badge}>{Math.min(n, 99)}</b></> },
  { id: "light", name: "The chasing light", use: "For a button that thinks it's famous.", sound: "pop", show: () => <span className={css.lit}>BUY ME</span> },
  { id: "confetti", name: "Confetti", use: "For the two seconds between payment and regret.", sound: "ding", show: () => <><span className={css.party}>PAID</span><span className={css.bits}>{bits(30, 15)}</span></> },
  { id: "jelly", name: "The jelly", use: "Does nothing. Outperforms most onboarding.", sound: "bump", show: () => <span className={css.jelly}>POKE</span> },
  { id: "heart", name: "The heart", use: "Free validation, one tap at a time.", sound: "pop", show: (_, on) => <><svg className={css.heart} data-on={on || undefined} viewBox="0 0 48 44"><path d="M24 42C4 28 2 18 4 11 8 0 20 1 24 10 28 1 40 0 44 11c2 7 0 17-20 31Z" /></svg>{on && <span className={css.bits}>{bits(10, 9)}</span>}</> },
  { id: "day", name: "Day and night", use: "Everyone asks for dark mode. Nobody says what they're hiding.", sound: "pop", show: (_, on) => <span className={css.sky} data-on={on || undefined}><i /></span> },
  { id: "card", name: "The flip", use: "Pricing pages, but honest about it.", sound: "shutter", show: (_, on) => <span className={css.card} data-on={on || undefined}><b>Only</b><b>₹₹₹₹</b></span> },
  { id: "count", name: "The meter", use: "Numbers look bigger when they arrive slowly.", sound: "bell", show: (n) => <span className={css.meter}>{around(4).map((i) => { const digit = n ? Math.floor(scatter(n * 4 + i, 5) * 10) : 1; return <span key={i}><i style={{ "--d": digit, "--i": i } as CSSProperties}>{around(10).map((d) => <b key={d}>{d}</b>)}</i></span>; })}</span> },
  { id: "tick", name: "The big tick", use: "Done. Now everyone can breathe.", sound: "ding", show: () => <svg className={css.tick} viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" pathLength="1" /><path d="m17 31 9 9 18-20" pathLength="1" /></svg> },
  { id: "wait", name: "The waiting bus", use: "Nobody minds waiting for a toy.", sound: "bump", show: () => <span className={css.road}><svg viewBox="0 0 60 40"><rect x="3" y="4" width="54" height="26" rx="5" fill="#d7263d" /><rect x="3" y="17" width="54" height="4" fill="#f9c80e" /><path d="M9 9h9v7H9ZM22 9h9v7h-9ZM35 9h9v7h-9ZM48 9h7v7h-7Z" fill="#fff" /><circle cx="17" cy="31" r="6" fill="#16205c" /><circle cx="44" cy="31" r="6" fill="#16205c" /></svg></span> },
  { id: "word", name: "The loud word", use: "For headlines that couldn't be improved, so were enlarged.", sound: "pop", show: () => <span className={css.word}>{[..."WAAAH!"].map((c, i) => <b key={i} style={{ "--i": i } as CSSProperties}>{c}</b>)}</span> },
];

export function CandyShop() {
  const [bounce, setBounce] = useState(60), [ms, setMs] = useState(700);
  const [licks, setLicks] = useState<Record<string, number>>({});
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const spring = easing(bounce / 100), eaten = Object.keys(licks).length;
  useEffect(() => () => clearTimeout(timer.current), []);

  const lick = (c: Candy) => { setLicks((l) => ({ ...l, [c.id]: (l[c.id] ?? 0) + 1 })); play(c.sound); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(`transition: all ${ms}ms ${spring};`); setCopied(true); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 2200); } catch { setCopied(false); }
  };

  return (
    <div className={css.shop} style={{ "--spring": spring, "--t": `${ms}ms` } as CSSProperties}>
      <div className={css.counter}>
        <label className={css.slider}><span><Word k="cs.bounce">Bounce</Word><b>{bounce}%</b></span><input type="range" min="0" max="100" value={bounce} onChange={(e) => setBounce(Number(e.target.value))} /></label>
        <label className={css.slider}><span><Word k="cs.time">How long</Word><b>{(ms / 1000).toFixed(1)} s</b></span><input type="range" min="200" max="2000" step="100" value={ms} onChange={(e) => setMs(Number(e.target.value))} /></label>
        <svg className={css.curve} viewBox="0 -70 200 190" aria-hidden><path d={`M${spring.slice(7, -1).split(", ").map((y, i, all) => `${((i / (all.length - 1)) * 200).toFixed(1)} ${(100 - Number(y) * 100).toFixed(1)}`).join("L")}`} /></svg>
        <button className="ticket" data-tone="ink" onClick={copy}>{copied ? <Word k="cs.copied">It's yours. Act natural.</Word> : <Word k="cs.copy">Steal this spring</Word>}</button>
        <p className={css.eaten} aria-live="polite">{eaten === CANDIES.length ? <Word k="cs.full">All eleven. That's a design system.</Word> : <Word k="cs.eaten" values={{ n: eaten, all: CANDIES.length }}>{"{n} of {all} licked"}</Word>}</p>
      </div>
      <ul className={css.tray}>
        {CANDIES.map((c) => {
          const n = licks[c.id] ?? 0, on = n % 2 === 1, stays = c.id === "day" || c.id === "card" || c.id === "count";
          return (
            <li key={c.id}>
              <button className={css.candy} data-kind={c.id} data-licked={n || undefined} onClick={() => lick(c)} aria-labelledby={`cs-${c.id}`}>
                <span className={css.stage} key={stays ? 0 : n} aria-hidden>{c.show(n, on)}</span>
                <span id={`cs-${c.id}`} className={css.name}><Word k={`cs.${c.id}`}>{c.name}</Word></span>
                <span className={css.use}><Word k={`cs.${c.id}.use`}>{c.use}</Word></span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
