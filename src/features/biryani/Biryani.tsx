"use client";

import { useState } from "react";
import { Word } from "@/features/remix";
import { play } from "@/features/sound";
import { LIMITS, SHOP, verdict, work, type Crisis, type Meat, type Shop } from "./cost";
import css from "./Biryani.module.css";

const INK: Record<string, string> = { meat: "#a3392b", rice: "#ffe6a8", potato: "#e9a23b", onion: "#b06ab3", ghee: "#ffc53d", gas: "#4b7bd1", waste: "#3b3a38", tax: "#8a94a6", app: "#e2543c", wages: "#2f8f83", rent: "#6c4f3a" };
const MEATS: { id: Meat; name: string }[] = [{ id: "chicken", name: "Chicken" }, { id: "mutton", name: "Mutton" }, { id: "egg", name: "Egg" }];
const CRISES: { id: Crisis; name: string }[] = [{ id: "onion", name: "Onion prices explode" }, { id: "gas", name: "Gas goes up again" }, { id: "cook", name: "The cook wants a raise" }];
const rupees = (n: number) => `${n < 0 ? "-" : ""}₹${Math.abs(Math.round(n)).toLocaleString("en-IN")}`;

/** A wedge of a plate, from one part of the way round to another. */
function wedge(from: number, to: number, r: number) {
  const at = (t: number) => `${(Math.sin(t * Math.PI * 2) * r).toFixed(2)} ${(-Math.cos(t * Math.PI * 2) * r).toFixed(2)}`;
  return to - from > 0.9999 ? `M0 ${-r}A${r} ${r} 0 1 1 -0.01 ${-r}Z` : `M0 0L${at(from)}A${r} ${r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${at(to)}Z`;
}

export function Biryani() {
  const [shop, setShop] = useState<Shop>(SHOP);
  const set = (change: Partial<Shop>) => setShop((s) => ({ ...s, ...change }));
  const { slices, keep, month, breakEven } = work(shop);
  const cost = shop.price - keep, whole = Math.max(shop.price, cost), losing = keep < 0;

  let turn = 0;
  const wedges = slices.map((s) => { const from = turn; turn += s.cost / whole; return { ...s, from, to: turn }; });

  const slider = (key: "plates" | "price" | "app" | "rent", label: string, show: string) => (
    <label className={css.slider}>
      <span><Word k={`bi.${key}`}>{label}</Word><b>{show}</b></span>
      <input type="range" min={LIMITS[key][0]} max={LIMITS[key][1]} step={key === "rent" ? 5000 : key === "price" ? 10 : 5} value={shop[key]} onChange={(e) => set({ [key]: Number(e.target.value) })} />
    </label>
  );

  return (
    <div className={css.canteen}>
      <div className={css.plateSide}>
        <svg className={css.plate} viewBox="-112 -112 224 224" data-losing={losing || undefined} role="img" aria-label={`One plate sells for ${rupees(shop.price)} and costs ${rupees(cost)}`}>
          <circle r="110" fill="#fffdf6" /><circle r="102" fill="none" stroke="#2f5fa8" strokeWidth="2" strokeDasharray="5 4" />
          <g>{wedges.map((w) => <path key={w.id} d={wedge(w.from, w.to, 94)} fill={INK[w.id]} stroke="#fffdf6" strokeWidth="1.4"><title>{`${w.name}: ${rupees(w.cost)}`}</title></path>)}</g>
          {!losing && <path d={wedge(turn, 1, 94)} fill="#1d9a5b" stroke="#fffdf6" strokeWidth="1.4"><title>{`You keep ${rupees(keep)}`}</title></path>}
          <circle r="46" fill="#fffdf6" />
          <text y="-13" textAnchor="middle" fontSize="13" fontWeight="700" fill="#4b3b12">{losing ? "you lose" : "you keep"}</text>
          <text y="15" textAnchor="middle" className={css.keep} fill={losing ? "#b3192e" : "#0f6b3e"}>{rupees(Math.abs(keep))}</text>
          <text y="31" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#4b3b12">a plate</text>
        </svg>
        <ul className={css.bill}>
          {[...slices].sort((a, b) => b.cost - a.cost).map((s) => <li key={s.id}><i style={{ background: INK[s.id] }} />{s.name}<b>{rupees(s.cost)}</b></li>)}
          <li data-keep={losing ? "no" : "yes"}><i style={{ background: losing ? "#b3192e" : "#1d9a5b" }} /><Word k="bi.you">You</Word><b>{rupees(keep)}</b></li>
        </ul>
      </div>

      <div className={css.counter}>
        <p className={css.verdict} aria-live="polite">{verdict(shop)}</p>
        <div className={css.sums}>
          <p><Word k="bi.month">Every month</Word><b data-bad={month < 0 || undefined}>{rupees(month)}</b></p>
          <p><Word k="bi.even">Plates a day to survive</Word><b data-bad={breakEven === null || breakEven > shop.plates || undefined}>{breakEven ?? <Word k="bi.never">Never</Word>}</b></p>
        </div>
        {slider("price", "Price of a plate", rupees(shop.price))}
        {slider("plates", "Plates a day", String(shop.plates))}
        {slider("app", "Orders through a delivery app", `${shop.app}%`)}
        {slider("rent", "Rent", rupees(shop.rent))}
        <div className={css.picks} role="group" aria-label="What's in it">
          {MEATS.map((m) => <button key={m.id} aria-pressed={shop.meat === m.id} onClick={() => { set({ meat: m.id }); play("pop"); }}><Word k={`bi.${m.id}`}>{m.name}</Word></button>)}
          <button aria-pressed={shop.potato} onClick={() => { set({ potato: !shop.potato }); play(shop.potato ? "crash" : "pop"); }}><Word k="bi.potato">With the potato</Word></button>
        </div>
        <div className={css.picks} role="group" aria-label="Ruin my day">
          {CRISES.map((c) => <button key={c.id} data-bad aria-pressed={shop.crisis === c.id} onClick={() => { const next = shop.crisis === c.id ? null : c.id; set({ crisis: next }); play(next ? "crash" : "pop"); }}><Word k={`bi.${c.id}`}>{c.name}</Word></button>)}
        </div>
        <p className={css.small}><Word k="bi.small">Rough Kolkata prices, rounded in your favour. A real one reads your stock and your bills and rounds nothing. I build those.</Word></p>
      </div>
    </div>
  );
}
