"use client";

import { useRef, useState } from "react";
import { Word } from "@/features/remix";
import { play } from "@/features/sound";
import { DIALECTS, LANGUAGES, roast, type Dialect, type Language } from "./roasts";
import css from "./Roast.module.css";

type Sent = { id: number; idea: string; dialect: Dialect; language: Language; line: string };
const STATUS = ["200 ROASTED", "201 EGO REDUCED", "202 ACCEPTED, BUT JUDGED", "226 I'M USED TO THIS"];

export function Roast() {
  const [dialect, setDialect] = useState<Dialect>("git");
  const [language, setLanguage] = useState<Language>("english");
  const [idea, setIdea] = useState("");
  const [sent, setSent] = useState<Sent[]>([]);
  const [copied, setCopied] = useState(false);
  const answer = useRef<HTMLDivElement>(null);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const line = roast(idea, dialect, language, sent[0]?.line ?? null, !sent.some((s) => s.idea === idea.trim()));
    setSent([{ id: (sent[0]?.id ?? 0) + 1, idea: idea.trim(), dialect, language, line }, ...sent].slice(0, 6));
    setCopied(false);
    play("crash");
    if (innerWidth < 860) answer.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const now = sent[0];
  return (
    <div className={css.desk}>
      <form className={css.ask} onSubmit={send}>
        <fieldset>
          <legend><Word k="ro.dialect">Dialect</Word></legend>
          {DIALECTS.map((d) => <label key={d.id}><input type="radio" name="dialect" checked={dialect === d.id} onChange={() => setDialect(d.id)} /><span>{d.name}</span></label>)}
        </fieldset>
        <fieldset>
          <legend><Word k="ro.language">Language</Word></legend>
          {LANGUAGES.map((l) => <label key={l.id}><input type="radio" name="language" checked={language === l.id} onChange={() => setLanguage(l.id)} /><span>{l.name}</span></label>)}
        </fieldset>
        <label className={css.idea}>
          <Word k="ro.idea">Your startup idea</Word>
          <textarea rows={3} maxLength={300} value={idea} onChange={(e) => setIdea(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form!.requestSubmit(); } }} placeholder="It's like Uber, but for..." />
        </label>
        <button className="ticket" data-tone="red"><Word k="ro.send">Send</Word></button>
      </form>

      <div className={css.screen} ref={answer}>
        <p className={css.url}><b>POST</b> /roast</p>
        <div aria-live="polite">
          {now ? (
            <div key={now.id} className={css.reply}>
              <p className={css.status}>{STATUS[now.id % STATUS.length]}</p>
              <p className={css.line}>{now.line}</p>
              <pre>{JSON.stringify({ idea: now.idea, dialect: now.dialect, language: now.language }, null, 2)}</pre>
            </div>
          ) : (
            <p className={css.line}><Word k="ro.empty">Tell me your idea. I'll be the one who doesn't say "interesting".</Word></p>
          )}
        </div>
        {now && (
          <button className={css.copy} onClick={() => { void navigator.clipboard.writeText(now.line).then(() => setCopied(true)); }}>
            {copied ? <Word k="ro.copied">Copied. Your co-founder suspected as much.</Word> : <Word k="ro.copy">Copy this roast</Word>}
          </button>
        )}
        {sent.length > 1 && <ol className={css.log}>{sent.slice(1).map((s) => <li key={s.id}>{s.line}</li>)}</ol>}
      </div>
    </div>
  );
}
