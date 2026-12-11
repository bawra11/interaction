"use client";

import { useMemo, useState } from "react";
import { CAMERAS, change, Choice, DRAWINGS, LANGUAGES, Popup, Swatch, TablePicker, useRemix, WordLine, type Camera, type Drawing, type Language } from "@/features/remix";
import { useGarage } from "../rides/store";
import { picture } from "../stops/painting";
import { MEMES } from "./memes";
import type { SpotName } from "./spots";
import css from "./EditLayer.module.css";

type P = { part: number; onClose: () => void };
const swap = <T,>(list: T[], i: number, x: T) => list.map((old, k) => (k === i ? x : old));

function Letters({ part, ...p }: P) {
  const letters = useRemix((r) => r.letters);
  return (
    <Popup title={`Block ${part + 1}: pick a language`} {...p}>
      <div className={css.grid}>
        {(Object.keys(LANGUAGES) as Language[]).map((k) => <button key={k} aria-pressed={letters[part] === k} onClick={() => change((r) => ({ ...r, letters: swap(r.letters, part, k) }))}><i>{LANGUAGES[k][1]}</i>{LANGUAGES[k][0]}</button>)}
      </div>
    </Popup>
  );
}

function Drawings(p: P) {
  const drawing = useRemix((r) => r.drawing);
  const names = Object.keys(DRAWINGS) as Drawing[], pictures = useMemo(() => names.map(picture), []);
  return (
    <Popup title="What did I draw?" {...p}>
      <div className={css.pictures}>
        {names.map((k, i) => <button key={k} aria-pressed={drawing === k} onClick={() => change((r) => ({ ...r, drawing: k }))}><img src={pictures[i]} alt="" />{DRAWINGS[k]}</button>)}
      </div>
    </Popup>
  );
}

function Posters({ part, ...p }: P) {
  const [i, setI] = useState(part), posters = useRemix((r) => r.posters);
  const put = (id: string) => change((r) => ({ ...r, posters: swap(r.posters, i, id) }));
  return (
    <Popup title="Pick a meme, change the words" {...p}>
      <div className={css.tabs} role="group" aria-label="Which poster">{[0, 1, 2, 3].map((k) => <button key={k} aria-pressed={k === i} aria-label={`Poster ${k + 1}`} onClick={() => setI(k)}>{k + 1}</button>)}</div>
      <WordLine key={i} k={`poster.${i + 1}`} label={`Poster ${i + 1} says`} max={14} />
      <div className={css.grid}>
        <button aria-pressed={!posters[i]} onClick={() => put("")}><i>↩</i>Mine</button>
        {Object.entries(MEMES).map(([id, [name, art]]) => <button key={id} aria-pressed={posters[i] === id} onClick={() => put(id)}><i aria-hidden data-small={/[a-z(_[]/i.test(art) || undefined}>{art}</i>{name}</button>)}
      </div>
    </Popup>
  );
}

function Cameras(p: P) {
  const { model, colour } = useRemix((r) => r.camera);
  return (
    <Popup title="Pick a camera" {...p}>
      <Choice label="Model" options={Object.keys(CAMERAS) as Camera[]} names={CAMERAS} value={model} onChange={(m) => change((r) => ({ ...r, camera: { ...r.camera, model: m } }))} />
      <Swatch label="Colour" value={colour} onChange={(c) => change((r) => ({ ...r, camera: { ...r.camera, colour: c } }))} />
    </Popup>
  );
}

function Turntable(p: P) {
  const { place } = useGarage();
  return <Popup title="Pick four rides out of 20" {...p}><TablePicker start={place} /></Popup>;
}

function Wall({ part, ...p }: P) {
  const [i, setI] = useState(part);
  return (
    <Popup title="The number plates" {...p}>
      <WordLine key={i} k={`wall.${i + 1}`} label={`Plate ${i + 1} of 18 says`} max={14} />
      <div className={css.tabs}><button onClick={() => setI((i + 17) % 18)}>Back</button><button onClick={() => setI((i + 1) % 18)}>Next</button></div>
    </Popup>
  );
}

export const POPUPS: Record<SpotName, (p: P) => React.ReactNode> = { letters: Letters, drawing: Drawings, posters: Posters, camera: Cameras, turntable: Turntable, wall: Wall };
