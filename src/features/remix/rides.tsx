"use client";

import { useState } from "react";
import { Choice, Line, Swatch } from "./controls";
import { change, useRemix } from "./store";
import { PAINTS, RIDE_LIST, RIDE_NAMES, seat, type RideName } from "./tokens";
import css from "./RemixPanel.module.css";

const put = (name: RideName, colour: string) => change((r) => ({ ...r, paints: { ...r.paints, [name]: colour } }));

/** A ride's colour, and whatever else it has. */
function Paint({ name }: { name: RideName }) {
  const paints = useRemix((r) => r.paints), bus = useRemix((r) => r.bus);
  return (
    <>
      {name === "bus" && <Line label="Bus number" value={bus.number} max={4} onChange={(v) => change((r) => ({ ...r, bus: { ...r.bus, number: v || " " } }))} />}
      <div className={css.swatches}>
        <Swatch label="Body" value={paints[name] ?? PAINTS[name]} onChange={(c) => put(name, c)} />
        {name === "bus" && <Swatch label="Stripe" value={bus.stripe} onChange={(stripe) => change((r) => ({ ...r, bus: { ...r.bus, stripe } }))} />}
      </div>
    </>
  );
}

/** What to ride through the story. */
export function RidePicker() {
  const ride = useRemix((r) => r.ride);
  return (
    <>
      <Paint name={ride} />
      <Choice label="Pick one of 20" options={RIDE_LIST} names={RIDE_NAMES} value={ride} onChange={(next) => change((r) => ({ ...r, ride: next }))} />
    </>
  );
}

/** The four on the turntable, out of twenty, and a colour for each. */
export function TablePicker({ start = 0 }: { start?: number }) {
  const [place, setPlace] = useState(start), table = useRemix((r) => r.table), paints = useRemix((r) => r.paints);
  return (
    <>
      <div className={css.four} role="group" aria-label="The four on the turntable">
        {table.map((name, i) => <button key={name} aria-pressed={i === place} onClick={() => setPlace(i)}><i style={{ background: paints[name] ?? PAINTS[name] }} />{RIDE_NAMES[name]}</button>)}
      </div>
      <Paint name={table[place]} />
      <Choice label={`Place ${place + 1}: pick one of 20`} options={RIDE_LIST} names={RIDE_NAMES} value={table[place]} onChange={(name) => change((r) => ({ ...r, table: seat(r.table, place, name) }))} />
    </>
  );
}
