"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Word } from "@/features/remix";
import { play, SoundButton } from "@/features/sound";
import { openChannel, type Message } from "./channel";
import { act, BURNERS, BURNS_AFTER, CHAOS, coach, DISHES, LEVELS, newGame, SECONDS, tick, type Action, type Game, type Hint, type Ticket } from "./engine";
import css from "./KitchenRush.module.css";

type Style = { paper: string; text: string; header: string; size: number; corner: number };
const PLAIN: Style = { paper: "#ffffff", text: "#1c1c24", header: "#1c1c24", size: 16, corner: 0 };

export function KitchenRush() {
  const [game, setGame] = useState<Game | null>(null);
  const [paused, setPaused] = useState(false);
  const [view, setView] = useState<"orders" | "dishes">("orders");
  const [style, setStyle] = useState(PLAIN);
  const now = useRef<Game | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const start = (level: number) => { now.current = newGame(level, Math.floor(Math.random() * 1e9)); setGame(now.current); setPaused(false); setView("orders"); };
  const go = useCallback((a: Action) => {
    const before = now.current;
    if (!before) return;
    const after = (now.current = act(before, a));
    play(after.sent > before.sent ? "ding" : "pop");
    setGame(after);
  }, []);

  const running = !!game && !game.over && !paused;
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const id = setInterval(() => {
      const t = performance.now(), before = now.current!, g = tick(before, Math.min(0.2, (t - last) / 1000));
      last = t;
      now.current = g;
      if (g.burnt > before.burnt || g.lives < before.lives) play("crash");
      else if (g.tickets.length > before.tickets.length) play("bell");
      setGame(g);
    }, 50);
    return () => clearInterval(id);
  }, [running]);

  // Mid-game, everything else gets out of the way.
  useEffect(() => {
    if (!running) return;
    document.documentElement.dataset.busy = "";
    top.current?.scrollIntoView({ block: "start" });
    return () => { delete document.documentElement.dataset.busy; };
  }, [running]);

  // Leaving the tab stops the kitchen. Nobody should lose a naan to a phone call.
  useEffect(() => {
    const away = () => { if (document.hidden) setPaused(true); };
    document.addEventListener("visibilitychange", away);
    return () => document.removeEventListener("visibilitychange", away);
  }, []);

  useEffect(() => {
    if (!game) return;
    const channel = openChannel();
    const tell = () => channel.postMessage({ type: "kitchen", open: !now.current!.over, waiting: now.current!.tickets.length } satisfies Message);
    channel.onmessage = (e: MessageEvent<Message>) => { if (e.data.type === "order") go(e.data); };
    const id = setInterval(tell, 700);
    return () => { clearInterval(id); channel.close(); };
  }, [!!game, go]);

  useEffect(() => {
    if (!running) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= BURNERS) go({ type: "plate", burner: n - 1 });
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [running, go]);

  if (!game) return <Start onStart={start} />;
  if (game.over) return <End game={game} onAgain={() => start(game.level)} onMenu={() => setGame(null)} />;

  const dark = game.chaos?.id === "power";
  const easy = game.level === 0, hint = easy ? coach(game) : null;
  return (
    <div ref={top} className={css.kitchen} data-dark={dark || undefined} style={{ "--paper-t": style.paper, "--text-t": style.text, "--header-t": style.header, "--size-t": `${style.size}px`, "--corner-t": `${style.corner}px` } as React.CSSProperties}>
      <div className={css.bar}>
        <p className={css.clock} data-low={game.clock < 15 || undefined}>{Math.ceil(game.clock)}</p>
        <p><Word k="kr.score">Score</Word> <b key={game.score} className={css.points}>{game.score}</b></p>
        <p><Word k="kr.angry">Angry customers:</Word> <b>{3 - game.lives}/3</b></p>
        <div className={css.tools}>
          <button onClick={() => setPaused(!paused)}>{paused ? <Word k="kr.resume">Resume</Word> : <Word k="kr.pause">Pause</Word>}</button>
          <SoundButton />
        </div>
      </div>

      <div className={css.news}>
        {easy ? <Coach game={game} hint={hint!} /> : (
          <div className={css.switch} role="group" aria-label="How to cook">
            <button aria-pressed={view === "orders"} onClick={() => setView("orders")}><Word k="kr.orders">One by one</Word></button>
            <button aria-pressed={view === "dishes"} onClick={() => setView("dishes")}><Word k="kr.dishes">Same dish together</Word></button>
          </div>
        )}
        <div aria-live="polite">
          {game.chaos && (
            <p className={css.trouble}>
              {CHAOS[game.chaos.id].say}
              {game.chaos.id === "printer" && <button className="ticket" onClick={() => go({ type: "fix" })}><Word k="kr.hit">Hit it</Word> ({CHAOS.printer.taps! - game.chaos.taps})</button>}
            </p>
          )}
        </div>
      </div>

      {view === "orders" ? (
        <ol className={css.rail}>{game.tickets.map((t) => <Slip key={t.id} t={t} game={game} go={go} next={hint && "item" in hint && hint.ticket === t.id ? hint.item : undefined} />)}</ol>
      ) : (
        <Dishes game={game} go={go} />
      )}

      <ol className={css.stove}>
        {game.burners.map((b, i) => {
          const done = b && b.left <= 0;
          return (
            <li key={i}>
              <button className={css.burner} data-on={!!b || undefined} data-done={done || undefined} disabled={!done} onClick={() => go({ type: "plate", burner: i })} style={{ "--food": b ? DISHES[b.dish].colour : "transparent", "--p": b ? 1 - b.left / b.total : 0, "--burn": done ? 1 - b.burn / BURNS_AFTER : 0 } as React.CSSProperties}>
                <span className={css.pan} />
                <span className={css.label}>{b ? <><Word k={`dish.${b.dish}`}>{DISHES[b.dish].name}</Word> {done && <b><Word k="kr.ready">Ready. Tap me.</Word></b>}</> : <Word k="kr.free">Free</Word>}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <details className={css.mine}>
        <summary><Word k="kr.mine">More: a waiter window, and your own colours</Word></summary>
        <div>
          <button onClick={() => window.open("/play/kitchen-rush/waiter/", "waiter", "width=420,height=760")}><Word k="kr.waiter">Open the waiter window</Word></button>
          {([["paper", "Ticket"], ["text", "Words"], ["header", "Top strip"]] as const).map(([k, label]) => <label key={k}><input type="color" value={style[k]} onChange={(e) => setStyle({ ...style, [k]: e.target.value })} /> {label}</label>)}
          <label>Text size <input type="range" min={13} max={24} value={style.size} onChange={(e) => setStyle({ ...style, size: +e.target.value })} /></label>
          <label>Corners <input type="range" min={0} max={28} value={style.corner} onChange={(e) => setStyle({ ...style, corner: +e.target.value })} /></label>
        </div>
      </details>

      {paused && (
        <div className={css.cover}>
          <h2><Word k="kr.paused">Paused. Real kitchens don't get this button.</Word></h2>
          <button className="ticket" autoFocus onClick={() => setPaused(false)}><Word k="kr.back">Back to the heat</Word></button>
        </div>
      )}
    </div>
  );
}

/** One line that says what to do next, and nothing else. */
function Coach({ game, hint }: { game: Game; hint: Hint }) {
  const dish = hint.dish ? DISHES[hint.dish].name : "";
  const fresh = game.sent === 1 && game.clock > SECONDS - 4;
  return (
    <p className={css.coach} aria-live="polite">
      {fresh ? <Word k="kr.c.that">That's the whole job. Now do it for 90 seconds.</Word>
        : hint.do === "cook" ? <Word k="kr.c.cook" values={{ dish }}>{"Tap {dish} to cook it."}</Word>
        : hint.do === "serve" ? <Word k="kr.c.serve" values={{ dish }}>{"{dish} is ready. Tap it again to serve."}</Word>
        : hint.do === "wait" ? <Word k="kr.c.wait">It's cooking. Wait for the ring to fill.</Word>
        : <Word k="kr.c.rest">Nobody's hungry. Enjoy it. It won't last.</Word>}
    </p>
  );
}

const DOING = { raw: "Cook", cooking: "Cooking", ready: "Serve", plated: "Done" } as const;

function Slip({ t, game, go, next }: { t: Ticket; game: Game; go: (a: Action) => void; next?: number }) {
  const part = t.left / t.limit;
  return (
    <li className={css.slip} data-late={part < 0.3 || undefined} data-vip={t.worth > 1 || undefined}>
      <p className={css.from}>{t.from}<span role="img" aria-label={part > 0.6 ? "Happy" : part > 0.3 ? "Bored" : "Furious"}>{part > 0.6 ? "😀" : part > 0.3 ? "😐" : "😡"}</span></p>
      <div className={css.time}><i style={{ scale: `${part} 1` }} /></div>
      <ul>
        {t.items.map((x, i) => {
          const burner = game.pans.find(([, id, k]) => id === t.id && k === i)?.[0];
          const b = burner === undefined ? null : game.burners[burner];
          return (
            <li key={i}>
              <button
                data-state={x.state} data-next={next === i || undefined}
                disabled={x.state === "plated" || x.state === "cooking"}
                style={{ "--p": b ? 1 - b.left / b.total : 0 } as React.CSSProperties}
                onClick={() => go(x.state === "ready" ? { type: "plate", burner: burner! } : { type: "cook", ticket: t.id, item: i })}
              >
                <Word k={`dish.${x.dish}`}>{DISHES[x.dish].name}</Word>
                <em><Word k={`kr.${x.state}`}>{DOING[x.state]}</Word></em>
              </button>
            </li>
          );
        })}
      </ul>
    </li>
  );
}

/** The same orders, sorted by dish: cook it once for everybody. */
function Dishes({ game, go }: { game: Game; go: (a: Action) => void }) {
  const list = Object.entries(DISHES).map(([id, d]) => ({ id, ...d, waiting: game.tickets.flatMap((t) => t.items.filter((i) => i.dish === id && i.state === "raw").map(() => t.from)) })).filter((d) => d.waiting.length);
  const full = !game.burners.includes(null);
  return (
    <div className={css.dishes}>
      {list.map((d) => {
        const out = d.id === "paneer" && game.chaos?.id === "paneer";
        return (
          <button key={d.id} className={css.dish} disabled={full || out} onClick={() => go({ type: "cookAll", dish: d.id })} style={{ "--food": d.colour } as React.CSSProperties}>
            <b>{d.waiting.length}</b>
            <span><Word k={`dish.${d.id}`}>{d.name}</Word></span>
            <small>{out ? "Out of stock" : full ? "No free burner" : d.waiting.length > 1 ? `Cook all ${d.waiting.length} in one pan` : "Cook it"}</small>
          </button>
        );
      })}
      {!list.length && <p><Word k="kr.calm">Nothing left to cook. Serve what's ready below.</Word></p>}
    </div>
  );
}

function Start({ onStart }: { onStart: (level: number) => void }) {
  return (
    <div className={css.menu}>
      <ol className={css.how}>
        <li><Word k="kr.how1">Tap a dish. It cooks.</Word></li>
        <li><Word k="kr.how2">Tap it again when it's ready. It's served.</Word></li>
        <li><Word k="kr.how3">Three angry customers and it's over. In real life it's one, with a phone.</Word></li>
      </ol>
      <div className={css.levels}>
        {LEVELS.map((l, i) => (
          <button key={l.name} onClick={() => onStart(i)}>
            <Word k={`kr.level${i}`}>{l.name}</Word>
            <small><Word k={`kr.level${i}.note`}>{NOTES[i]}</Word></small>
          </button>
        ))}
      </div>
    </div>
  );
}
const NOTES = ["Slow. I'll be kind, briefly.", "Busy. Something jams. It's always the printer.", "You'll want to blame the staff. You're the staff."];

function End({ game, onAgain, onMenu }: { game: Game; onAgain: () => void; onMenu: () => void }) {
  const lasted = Math.round(SECONDS - game.clock);
  return (
    <div className={css.menu}>
      <h2 className={css.verdict}>
        {game.over === "angry"
          ? <Word k="kr.lost" values={{ n: lasted }}>{"You lasted {n} seconds. Some people do this every night, and then mop."}</Word>
          : <Word k="kr.won">Ninety seconds and nobody cried. Real kitchens call that prep.</Word>}
      </h2>
      <dl className={css.stats}>
        <div><dt>Score</dt><dd>{game.score}</dd></div>
        <div><dt>Tickets sent</dt><dd>{game.sent}</dd></div>
        <div><dt>Dishes burnt</dt><dd>{game.burnt}</dd></div>
        <div><dt>Cooked in bulk</dt><dd>{game.batched}</dd></div>
      </dl>
      <p className={css.hint}>
        {game.batched
          ? <Word k="kr.smart">You found the one switch real kitchens paid me for. They took longer.</Word>
          : <Word k={game.level ? "kr.hint" : "kr.easy"}>{game.level ? "Try Same dish together: five naans on five tickets go in one pan. It sounds obvious. So did the wheel, afterwards." : "Too easy? Friday Night lets you cook five naans for five tickets in one pan. I built that for real kitchens."}</Word>}
      </p>
      <p className={css.again}>
        <button className="ticket" data-tone="red" autoFocus onClick={onAgain}><Word k="kr.again">Again, with dignity</Word></button>
        <button className="ticket" data-tone="paper" onClick={onMenu}><Word k="kr.levels">Pick another night</Word></button>
      </p>
    </div>
  );
}
