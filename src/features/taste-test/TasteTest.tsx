"use client";

import { useEffect, useRef, useState } from "react";
import { Word } from "@/features/remix";
import { CopyLink } from "@/features/site";
import { play } from "@/features/sound";
import { unpack } from "@/lib/share";
import { ART } from "./art";
import { REFERENCE } from "./reference";
import { DISHES, isAnswers, match, PERSONALITIES, profile, recommend, TRAITS, verdict, workings } from "./taste";
import css from "./TasteTest.module.css";

const toAnswers = (row: string) => [...row].map((c) => c === "1");
const isInvite = (x: unknown): x is { taste: boolean[] } => isAnswers((x as { taste?: unknown } | null)?.taste);
const friendLine = (n: number) => (n >= 90 ? "Marry. Or at least share a starter." : n >= 60 ? "Fine. Split the bill." : n >= 30 ? "Order separately." : "Never share a plate.");

export function TasteTest() {
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [friend, setFriend] = useState<boolean[] | null>(null);
  const [askReference, setAskReference] = useState(false);

  useEffect(() => {
    setAskReference(new URLSearchParams(location.search).has("reference"));
    const read = () => { void unpack(location.hash.slice(1), isInvite).then((d) => setFriend(d?.taste ?? null)); };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  const answer = (yes: boolean) => { play(yes ? "pop" : "shutter"); setAnswers((a) => (a.length < DISHES.length ? [...a, yes] : a)); };
  const done = answers.length === DISHES.length;

  return (
    <div className={css.table}>
      {done ? (
        <Result answers={answers} friend={friend} askReference={askReference} again={() => setAnswers([])} />
      ) : (
        <>
          <div>
            {friend && !answers.length && <p className={css.invite}><Word k="tt.invite">A friend has already played. Swipe, and find out if you can eat together.</Word></p>}
            <Card key={answers.length} index={answers.length} onAnswer={answer} />
          </div>
          <Shape answers={answers} />
        </>
      )}
    </div>
  );
}

function Card({ index, onAnswer }: { index: number; onAnswer: (yes: boolean) => void }) {
  const dish = DISHES[index];
  const card = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const gone = useRef(false);

  const move = (dx: number) => {
    const el = card.current!;
    el.style.translate = `${dx}px 0`;
    el.style.rotate = `${dx / 22}deg`;
    el.dataset.lean = dx > 40 ? "yes" : dx < -40 ? "no" : "";
  };
  const decide = (yes: boolean) => {
    if (gone.current) return;
    gone.current = true;
    card.current!.style.transition = "translate .22s ease-in, rotate .22s ease-in, opacity .22s";
    move(yes ? 520 : -520);
    card.current!.style.opacity = "0";
    setTimeout(() => onAnswer(yes), 200);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.target as HTMLElement).closest("input, textarea, [data-editor], [contenteditable]")) return; if (e.key === "ArrowRight") decide(true); if (e.key === "ArrowLeft") decide(false); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className={css.deal}>
      <div
        ref={card} className={css.card}
        onPointerDown={(e) => { start.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (start.current !== null) move(e.clientX - start.current); }}
        onPointerUp={(e) => { if (start.current === null) return; const dx = e.clientX - start.current; start.current = null; if (Math.abs(dx) > 90) decide(dx > 0); else move(0); }}
        onPointerCancel={() => { start.current = null; move(0); }}
      >
        <svg viewBox="0 0 200 200" aria-hidden><circle cx="100" cy="100" r="94" fill="#f3f5fb" /><circle cx="100" cy="100" r="80" fill="#fff" />{ART[dish.id]}</svg>
        <h2><Word k={`tt.${dish.id}`}>{dish.name}</Word></h2>
        <p><Word k={`tt.${dish.id}.line`}>{dish.line}</Word></p>
        <span className={css.stampYes} aria-hidden>Eat</span><span className={css.stampNo} aria-hidden>No</span>
      </div>
      <div className={css.choose}>
        <button className="ticket" data-tone="paper" onClick={() => decide(false)}><Word k="tt.no">Not near me</Word></button>
        <button className="ticket" data-tone="ink" onClick={() => decide(true)}><Word k="tt.yes">Get in my mouth</Word></button>
      </div>
      <p className={css.count}>{index + 1} of {DISHES.length}</p>
    </div>
  );
}

function Shape({ answers }: { answers: boolean[] }) {
  const p = profile(DISHES.map((_, i) => answers[i] ?? false));
  const at = (t: number, r: number) => { const a = (t / 6) * Math.PI * 2 - Math.PI / 2; return [130 + r * Math.cos(a), 130 + r * Math.sin(a)]; };
  const ring = (r: number) => TRAITS.map((_, t) => at(t, r).join(",")).join(" ");
  return (
    <svg className={css.shape} viewBox="-30 -8 320 276" role="img" aria-label={TRAITS.map((t, i) => `${t} ${Math.round(p[i] * 100)}%`).join(", ")}>
      {[96, 64, 32].map((r) => <polygon key={r} points={ring(r)} fill={r === 96 ? "#ffffff55" : "none"} stroke="#4a0f28" strokeOpacity=".3" strokeWidth="1.5" />)}
      <polygon className={css.blob} points={TRAITS.map((_, t) => at(t, 4 + p[t] * 92).join(",")).join(" ")} fill="#16205c" fillOpacity=".88" stroke="#16205c" strokeWidth="4" strokeLinejoin="round" />
      {TRAITS.map((t, i) => { const [x, y] = at(i, 114); return <text key={t} x={x} y={y + 5} textAnchor={Math.abs(x - 130) < 5 ? "middle" : x > 130 ? "start" : "end"} fontSize="16" fontWeight="700" fill="#4a0f28">{t}</text>; })}
    </svg>
  );
}

function Result({ answers, friend, askReference, again }: { answers: boolean[]; friend: boolean[] | null; askReference: boolean; again: () => void }) {
  const who = verdict(answers), personality = PERSONALITIES[who];
  const reference = REFERENCE.length === DISHES.length ? match(answers, toAnswers(REFERENCE)) : null;
  const row = answers.map((a) => (a ? 1 : 0)).join("");
  return (
    <div className={css.result}>
      <div className={css.verdict}>
        <p className={css.small}><Word k="tt.verdict">The verdict nobody asked for</Word></p>
        <h2><Word k={`tt.${who}.name`}>{personality.name}</Word></h2>
        <p className={css.line}><Word k={`tt.${who}.said`}>{personality.line}</Word></p>
        {reference !== null && <p className={css.line}><Word k="tt.reference" values={{ n: reference }}>{"You match baWra11 {n}%. The rest is what scientists call noise."}</Word></p>}
        {friend && <p className={css.friend}><b>{match(answers, friend)}%</b> <span><Word k="tt.friend">You and your friend.</Word> {friendLine(match(answers, friend))}</span></p>}
        {askReference && <p className={css.line}>Your row: <code>{row}</code></p>}
        <p className={css.buttons}>
          <CopyLink k="tt.share" data={{ taste: answers }} tone="red">Send to a friend</CopyLink>
          <button className="ticket" data-tone="paper" onClick={again}><Word k="tt.again">Lie better this time</Word></button>
        </p>
      </div>
      <Shape answers={answers} />
      <div className={css.picks}>
        <h3><Word k="tt.picks">What you should order</Word></h3>
        <ul>{recommend(answers).map((p) => <li key={p.name}><b>{p.name}</b> <span>because of {p.because[0]} and {p.because[1]}</span></li>)}</ul>
        <details>
          <summary><Word k="tt.maths">Show me the maths</Word></summary>
          <p><Word k="tt.how">Your shape says how much more, or less, than your own average you want each taste. Times how much of it the dish has. Add up. Highest wins. That's it. That's the algorithm people pay for.</Word></p>
          <div className={css.scroll}>
            <table>
              <thead><tr><th>Dish</th>{TRAITS.map((t) => <th key={t}>{t}</th>)}<th>Total</th></tr></thead>
              <tbody>
                {recommend(answers).map((p) => (
                  <tr key={p.name}><th>{p.name}</th>{workings(answers, p.name).map((w) => <td key={w.trait}>{w.has ? `${w.want.toFixed(2)} × ${w.has}` : ""}</td>)}<td><b>{p.score.toFixed(2)}</b></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </div>
  );
}
