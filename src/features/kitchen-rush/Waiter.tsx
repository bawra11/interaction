"use client";

import { useEffect, useRef, useState } from "react";
import { Word } from "@/features/remix";
import { openChannel, type Message } from "./channel";
import { DISHES } from "./engine";
import css from "./Waiter.module.css";

/** A second window that punches orders straight into the kitchen. */
export function Waiter() {
  const channel = useRef<BroadcastChannel | null>(null);
  const [kitchen, setKitchen] = useState<{ open: boolean; waiting: number; at: number } | null>(null);
  const [table, setTable] = useState(4);
  const [order, setOrder] = useState<string[]>([]);
  const [sent, setSent] = useState(0);

  useEffect(() => {
    const c = (channel.current = openChannel());
    c.onmessage = (e: MessageEvent<Message>) => { if (e.data.type === "kitchen") setKitchen({ ...e.data, at: Date.now() }); };
    const id = setInterval(() => setKitchen((k) => (k && Date.now() - k.at > 2500 ? null : k)), 1000);
    return () => { clearInterval(id); c.close(); };
  }, []);

  const open = kitchen?.open;
  const send = () => { channel.current?.postMessage({ type: "order", from: `Table ${table}`, dishes: order } satisfies Message); setOrder([]); setSent(sent + 1); };

  return (
    <main className={css.waiter}>
      <h1><Word k="kr.w.title">You're the waiter now.</Word></h1>
      <p className={css.status} data-open={open || undefined}>
        {open ? <>{kitchen!.waiting} tickets waiting. <Word k="kr.w.open">Add more. They love that.</Word></> : <Word k="kr.w.closed">No kitchen found. Start a game of Kitchen Rush in the other window.</Word>}
      </p>
      <label className={css.table}><Word k="kr.w.table">Table</Word> <input type="number" min={1} max={99} value={table} onChange={(e) => setTable(Math.min(99, Math.max(1, +e.target.value || 1)))} /></label>
      <ul className={css.dishes}>
        {Object.entries(DISHES).map(([id, d]) => {
          const n = order.filter((x) => x === id).length;
          return <li key={id}><button disabled={order.length >= 6} onClick={() => setOrder([...order, id])} style={{ "--food": d.colour } as React.CSSProperties}><Word k={`dish.${id}`}>{d.name}</Word>{n > 0 && <b>{n}</b>}</button></li>;
        })}
      </ul>
      <div className={css.actions}>
        <button className="ticket" data-tone="red" disabled={!order.length || !open} onClick={send}><Word k="kr.w.send">Punch it in</Word></button>
        <button className="ticket" data-tone="paper" disabled={!order.length} onClick={() => setOrder([])}><Word k="kr.w.clear">Forget it</Word></button>
      </div>
      <p aria-live="polite">{sent > 0 && <Word k="kr.w.sent" values={{ n: sent }}>{"Orders punched: {n}. The chef knows your name now."}</Word>}</p>
    </main>
  );
}
