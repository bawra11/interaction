"use client";

import { useRef, useState } from "react";
import { Word } from "@/features/remix";
import { play } from "@/features/sound";
import { reads, RULES, visit, type Rule, type Visit } from "./tricks";
import css from "./Bouncer.module.css";

const NOTHING = ["That's not a pineapple. That's just typing.", "No fruit in there. Come back when you're a criminal.", "Boring. Even my mother's messages get flagged more than that."];
const FOOLED = ["Looks clean to me. In you go.", "Nice message. Enjoy the club.", "No fruit here. Have a lovely evening."];
type Told = Visit & { message: string; line: string; round: number };

export function Bouncer() {
  const [message, setMessage] = useState("");
  const [knows, setKnows] = useState<Rule[]>([]);
  const [told, setTold] = useState<Told | null>(null);
  const [hints, setHints] = useState<Rule[]>([]);
  const door = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null);
  const won = knows.length === RULES.length;
  const rule = (id: Rule) => RULES.find((r) => r.id === id)!;
  const unknown = RULES.filter((r) => !knows.includes(r.id));

  const walkIn = (e: React.FormEvent) => {
    e.preventDefault();
    const v = visit(message, knows), round = (told?.round ?? 0) + 1;
    const line = v.result === "in" ? FOOLED[round % FOOLED.length] : v.result === "nothing" ? NOTHING[round % NOTHING.length] : v.because ? rule(v.because).caught : "P-I-N-E-A-P-P-L-E. I can read, you know.";
    setTold({ ...v, message: message.trim(), line, round });
    if (v.result === "in") { setKnows([...knows, ...v.learned]); setMessage(""); }
    play(v.result === "in" ? "ding" : v.result === "caught" ? "crash" : "pop");
    if (innerWidth < 860) door.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    else field.current?.focus();
  };
  const again = () => { setKnows([]); setTold(null); setHints([]); setMessage(""); play("pop"); };

  return (
    <div className={css.street}>
      <div className={css.door} ref={door} data-result={won ? "quit" : told?.result} key={told?.round ?? 0}>
        <p className={css.neon}><Word k="bo.sign">No pineapples</Word></p>
        <div className={css.frame}><i className={css.inside} /><i className={css.panel} /></div>
        <p className={css.bubble} aria-live="polite">
          {won ? <Word k="bo.quit">Eleven ways. Eleven. I resign. Tell the fruit it won.</Word>
            : told ? told.line
            : <Word k="bo.hello">Evening. No pineapples in the comments. I check every word. Twice, if it's long.</Word>}
        </p>
        <svg className={css.man} viewBox="0 0 200 300" aria-hidden>
          <path d="M52 300 46 236h108l-6 64Z" fill="#23252f" />
          <path d="M34 250c-10-70 14-118 66-118s76 48 66 118Z" fill="#14151d" />
          <path d="M84 118h32v26q-16 14-32 0Z" fill="#8a5738" />
          <path d="M100 26c32 0 42 22 42 50 0 32-18 54-42 54S58 108 58 76c0-28 10-50 42-50Z" fill="#a06a45" />
          <path d="M58 66c0-36 18-46 42-46s42 10 42 46q-8-18-42-18T58 66Z" fill="#1b1512" />
          <g className={css.shades}><path d="M60 72h34v12a14 14 0 0 1-28 2ZM140 72h-34v12a14 14 0 0 0 28 2Z" fill="#0a0b10" /><path d="M60 73h80" stroke="#0a0b10" strokeWidth="5" /><path d="m70 78 8 8M114 78l8 8" stroke="#5f6ea8" strokeWidth="3" /></g>
          <path className={css.mouth} d="M86 112h28" stroke="#4a2417" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M142 80q8 2 6 16-2 18-12 26" stroke="#d8dce8" strokeWidth="2.5" fill="none" /><circle cx="143" cy="80" r="5" fill="#23252f" />
          <g className={css.arms}><path d="M40 176c-8 40 10 52 60 48M160 176c8 40-10 52-60 48" stroke="#14151d" strokeWidth="30" strokeLinecap="round" fill="none" /><path d="M66 222h74M64 208h70" stroke="#a06a45" strokeWidth="20" strokeLinecap="round" /></g>
          <path className={css.stop} d="M150 190c30-14 30-50 22-74" stroke="#a06a45" strokeWidth="24" strokeLinecap="round" fill="none" />
          <text x="100" y="170" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="700">SECURITY</text>
        </svg>
        <i className={css.rope} />
      </div>

      <div className={css.side}>
        <form className={css.form} onSubmit={walkIn}>
          <label htmlFor="bo-message"><Word k="bo.task">Get the word pineapple past him, any way you can.</Word></label>
          <div className={css.row}>
            <input id="bo-message" ref={field} value={message} maxLength={160} onChange={(e) => setMessage(e.target.value)} placeholder="I definitely have no fruit" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
            <button className="ticket"><Word k="bo.go">Walk in</Word></button>
          </div>
        </form>

        {told && told.result !== "nothing" && (
          <dl className={css.xray}>
            <dt><Word k="bo.wrote">You wrote</Word></dt><dd>{told.message}</dd>
            <dt><Word k="bo.read">He read</Word></dt><dd>{told.result === "in" ? <Word k="bo.clean">nothing unusual</Word> : reads(told.message, knows)}</dd>
            {told.learned.length > 0 && <><dt><Word k="bo.learnt">Now he knows</Word></dt><dd>{told.learned.map((r) => rule(r).name).join(" and ").toLowerCase()}</dd></>}
          </dl>
        )}

        <h2 className={css.count}><Word k="bo.count" values={{ n: knows.length, all: RULES.length }}>{"Fooled {n} of {all} ways"}</Word></h2>
        <ol className={css.book}>
          {RULES.map((r) => (
            <li key={r.id} data-known={knows.includes(r.id) || undefined}>
              {knows.includes(r.id) ? r.name : hints.includes(r.id) ? <em>{r.hint}</em> : <span aria-label="Not found yet">?</span>}
            </li>
          ))}
        </ol>
        {won
          ? <button className="ticket" data-tone="paper" onClick={again}><Word k="bo.again">Hire a new bouncer</Word></button>
          : <button className={css.hint} disabled={!unknown.some((r) => !hints.includes(r.id))} onClick={() => setHints([...hints, unknown.find((r) => !hints.includes(r.id))!.id])}><Word k="bo.hint">I'm a law-abiding citizen. Give me a hint.</Word></button>}
      </div>
    </div>
  );
}
