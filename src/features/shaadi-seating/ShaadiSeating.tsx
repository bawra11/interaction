"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Word } from "@/features/remix";
import { play } from "@/features/sound";
import { fights, grudgesOf, GUESTS, hint, SEATS, START, swap, tableOf, TABLES } from "./seating";
import css from "./ShaadiSeating.module.css";

const guest = (id: string) => GUESTS.find((g) => g.id === id)!;

/** Where things stand in the hall, in hundredths of its width and height. */
const centre = (table: number) => ({ x: 25 + 50 * (table % 2), y: 25 + 50 * Math.floor(table / 2) });
const place = (seat: number) => {
  const c = centre(Math.floor(seat / SEATS)), turn = ((seat % SEATS) * 60 - 90) * (Math.PI / 180);
  return { x: c.x + 16.5 * Math.cos(turn), y: c.y + 16.5 * Math.sin(turn) };
};

/** An angry zigzag from one guest to another. */
function zigzag(from: number, to: number) {
  const a = place(from), b = place(to), dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy), bends = Math.max(4, Math.round(far / 2.6));
  return Array.from({ length: bends + 1 }, (_, i) => {
    const off = i === 0 || i === bends ? 0 : i % 2 ? 1 : -1, t = i / bends;
    return `${(a.x + dx * t - (dy / far) * off).toFixed(2)},${(a.y + dy * t + (dx / far) * off).toFixed(2)}`;
  }).join(" ");
}

export function ShaadiSeating() {
  const [seating, setSeating] = useState(START);
  const [picked, setPicked] = useState<string | null>(null);
  const [swaps, setSwaps] = useState(0);
  const [helps, setHelps] = useState(0);
  const [closed, setClosed] = useState(false);
  const hall = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  const angry = fights(seating), peace = angry.length === 0;
  const hates = new Set(picked ? grudgesOf(picked).map((g) => (g.a === picked ? g.b : g.a)) : []);
  const cross = new Set(angry.flatMap((g) => [g.a, g.b]));

  const trade = (a: string, b: string) => {
    if (a === b) return;
    const next = swap(seating, a, b), left = fights(next).length;
    setSeating(next);
    setSwaps((n) => n + 1);
    setPicked(null);
    setClosed(false);
    play(left === 0 ? "ding" : left > angry.length ? "crash" : "pop");
  };
  const tap = (id: string) => {
    if (dragged.current) { dragged.current = false; return; }
    if (peace) return;
    if (!picked) { setPicked(id); play("bump"); } else if (picked === id) setPicked(null); else trade(picked, id);
  };
  const help = () => {
    const pair = hint(seating);
    if (pair) { setHelps((n) => n + 1); trade(...pair); }
  };
  const again = () => { setSeating(START); setPicked(null); setSwaps(0); setHelps(0); setClosed(false); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPicked(null); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const drop = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current, el = e.currentTarget;
    drag.current = null;
    if (!d?.moved) return;
    dragged.current = true;
    setTimeout(() => { dragged.current = false; }, 0);
    el.style.translate = "";
    delete el.dataset.dragging;
    if (e.type === "pointercancel") return;
    const box = hall.current!.getBoundingClientRect(), x = ((e.clientX - box.left) / box.width) * 100, y = ((e.clientY - box.top) / box.height) * 100;
    const near = seating.map((id, seat) => ({ id, far: Math.hypot(place(seat).x - x, place(seat).y - y) })).sort((p, q) => p.far - q.far)[0];
    if (near.far < 9) trade(d.id, near.id);
  };

  const card = picked ? guest(picked) : null;

  return (
    <div className={css.hallway}>
      <div className={css.hall} ref={hall}>
        {Array.from({ length: TABLES }, (_, t) => {
          const n = angry.filter((g) => tableOf(seating, g.a) === t).length, c = centre(t);
          const welcome = picked && tableOf(seating, picked) !== t && !seating.some((id) => tableOf(seating, id) === t && hates.has(id));
          return <div key={t} className={css.table} data-calm={n === 0 || undefined} data-welcome={welcome || undefined} style={{ left: `${c.x}%`, top: `${c.y}%` }} />;
        })}
        <svg className={css.lines} viewBox="0 0 100 100" aria-hidden>
          {angry.map((g) => <polyline key={g.a + g.b} points={zigzag(seating.indexOf(g.a), seating.indexOf(g.b))} />)}
        </svg>
        {Array.from({ length: TABLES }, (_, t) => {
          const n = angry.filter((g) => tableOf(seating, g.a) === t).length, c = centre(t);
          return (
            <p key={t} className={css.sign} data-calm={n === 0 || undefined} style={{ left: `${c.x}%`, top: `${c.y}%` }}>
              {n ? <Word k={n === 1 ? "ss.fight" : "ss.fights"} values={{ n }}>{n === 1 ? "1 fight" : "{n} fights"}</Word> : <Word k="ss.calm">Peace</Word>}
            </p>
          );
        })}
        {GUESTS.map((g) => {
          const seat = seating.indexOf(g.id), at = place(seat);
          return (
            <button
              key={g.id} className={css.guest} style={{ left: `${at.x}%`, top: `${at.y}%` }}
              data-picked={picked === g.id || undefined} data-hated={hates.has(g.id) || undefined} data-cross={cross.has(g.id) || undefined}
              aria-pressed={picked === g.id}
              aria-label={`${g.name}, table ${Math.floor(seat / SEATS) + 1}${cross.has(g.id) ? ", fighting" : ""}${hates.has(g.id) ? `, can't stand ${card!.name}` : ""}`}
              onClick={() => tap(g.id)}
              onPointerDown={(e) => { if (e.button === 0 && !peace) { drag.current = { id: g.id, x: e.clientX, y: e.clientY, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); } }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (!d) return;
                const dx = e.clientX - d.x, dy = e.clientY - d.y;
                if (!d.moved && Math.hypot(dx, dy) < 8) return;
                if (!d.moved) { d.moved = true; setPicked(g.id); e.currentTarget.dataset.dragging = ""; }
                e.currentTarget.style.translate = `calc(-50% + ${dx}px) calc(-50% + ${dy}px)`;
              }}
              onPointerUp={drop} onPointerCancel={drop}
            >
              <span className={css.face} aria-hidden>{g.face}</span>
              <span className={css.name}><Word k={`ss.g.${g.id}`}>{g.name}</Word></span>
            </button>
          );
        })}
        {peace && !closed && (
          <div className={css.end} role="dialog" aria-label="Peace">
            <h2><Word k="ss.win">Nobody is fighting. Legally, this may not be a wedding.</Word></h2>
            <p>{verdict(swaps)}</p>
            {helps > 0 && <p><Word k={helps === 1 ? "ss.bill1" : "ss.bill"} values={{ n: helps }}>{helps === 1 ? "One of those swaps was mine. It's on your bill." : "{n} of those swaps were mine. They're on your bill."}</Word></p>}
            <div className={css.ends}>
              <button className="ticket" onClick={again}><Word k="ss.again">Ruin another wedding</Word></button>
              <button className="ticket" data-tone="paper" onClick={() => setClosed(true)}><Word k="ss.look">Admire it</Word></button>
            </div>
          </div>
        )}
      </div>

      <div className={css.panel}>
        <div className={css.score} role="status">
          <strong key={angry.length}>{angry.length}</strong>
          <span>{peace ? <Word k="ss.left0">fights. I'd like this in writing.</Word> : <Word k={angry.length === 1 ? "ss.left1" : "ss.left"}>{angry.length === 1 ? "fight left. Make it none." : "fights left. Make it none."}</Word>}</span>
        </div>
        {card && <p className={css.told}><span aria-hidden>{card.face}</span> <Word k={`ss.g.${card.id}`}>{card.name}</Word> <Word k="ss.told" values={{ who: grudgesOf(card.id).map((g) => guest(g.a === card.id ? g.b : g.a)).map((x) => `${x.face} ${x.name}`).join(", ") }}>{"can't sit with {who}. Tap who to swap with."}</Word></p>}
        <p className={css.how} data-picked={!!card || undefined}><Word k="ss.how">Tap two guests and they swap chairs. Or drag one onto the other. Guests who hate each other can't share a table.</Word></p>

        <div className={css.card}>
          {card ? (
            <>
              <h2><span aria-hidden>{card.face}</span> <Word k={`ss.g.${card.id}`}>{card.name}</Word></h2>
              <p className={css.cant}><Word k="ss.cant">Can't sit with:</Word></p>
              <ul>
                {grudgesOf(card.id).map((g) => {
                  const other = guest(g.a === card.id ? g.b : g.a);
                  return <li key={other.id}><b><span aria-hidden>{other.face}</span> <Word k={`ss.g.${other.id}`}>{other.name}</Word></b> <Word k={`ss.r.${g.a}.${g.b}`}>{g.why}</Word></li>;
                })}
              </ul>
              <p className={css.where}><Word k="ss.where">Glowing tables will have them. Now tap who they swap with.</Word></p>
            </>
          ) : peace ? (
            <>
              <h2><Word k="ss.over">Quick, take the photo.</Word></h2>
              <p><Word k="ss.pitch">This is my whole job, by the way. Your budget, your deadline and your brother-in-law's opinion, all at one table, not fighting.</Word></p>
              <Link className="ticket" data-tone="red" href="#hire"><Word k="ss.hire">Hire me before they wake up</Word></Link>
            </>
          ) : (
            <>
              <h2><Word k="ss.now">Fighting right now</Word></h2>
              <ul>
                {angry.slice(0, 4).map((g) => (
                  <li key={g.a + g.b}><b><span aria-hidden>{guest(g.a).face}</span> <Word k={`ss.g.${g.a}`}>{guest(g.a).name}</Word> <Word k="ss.vs">vs</Word> <span aria-hidden>{guest(g.b).face}</span> <Word k={`ss.g.${g.b}`}>{guest(g.b).name}</Word></b> <Word k={`ss.r.${g.a}.${g.b}`}>{g.why}</Word></li>
                ))}
              </ul>
              {angry.length > 4 && <p className={css.where}><Word k="ss.more" values={{ n: angry.length - 4 }}>{"And {n} more. Lovely family."}</Word></p>}
            </>
          )}
        </div>

        <div className={css.buttons}>
          <button className="ticket" disabled={peace} onClick={help}><Word k="ss.help">Do one for me</Word></button>
          <button className="ticket" data-tone="paper" disabled={!swaps} onClick={again}><Word k="ss.reset">Start again</Word></button>
          <span className={css.count}><Word k={swaps === 1 ? "ss.swap" : "ss.swaps"} values={{ n: swaps }}>{swaps === 1 ? "1 swap" : "{n} swaps"}</Word></span>
        </div>
      </div>
    </div>
  );
}

function verdict(n: number) {
  if (n <= 8) return <Word k="ss.v1" values={{ n }}>{"{n} swaps. You come from a large family, or you've left one."}</Word>;
  if (n <= 15) return <Word k="ss.v2" values={{ n }}>{"{n} swaps. The wedding planner would like your number, and some water."}</Word>;
  if (n <= 30) return <Word k="ss.v3" values={{ n }}>{"{n} swaps. The food is cold, but so is the war."}</Word>;
  return <Word k="ss.v4" values={{ n }}>{"{n} swaps. The couple has left. Their children say hello."}</Word>;
}
