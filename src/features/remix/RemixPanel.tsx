"use client";

import { useEffect, useRef, useState } from "react";
import { Choice, Line, Swatch } from "./controls";
import { isEditing, openPanel, PANELS, setEditing, useEditing } from "./editing";
import { HeroFace } from "./HeroFace";
import { RidePicker } from "./rides";
import { canRedo, canUndo, change, redo, startOver, undo, useRemix } from "./store";
import { TextBar, useTextEditing } from "./TextBar";
import { COLOURS, GENDERS, isChanged, SCENE_COLOURS, type ColourName, type Hero } from "./tokens";
import css from "./RemixPanel.module.css";

const COLOUR_NAMES: Record<ColourName, string> = { paper: "Paper", rule: "Lines", margin: "Margin", ink: "Ink", red: "Red", yellow: "Yellow" };
const DRAWERS = { Colours, Hero: HeroDrawer, Ride: RidePicker };

/** Turns the site into an editor of itself, for this session. */
export function RemixPanel() {
  const r = useRemix(), { on, panel } = useEditing(), changed = isChanged(r);
  const begin = useRef<HTMLButtonElement>(null), drawer = useRef<HTMLDivElement>(null);
  useTextEditing(on);

  useEffect(() => {
    const root = document.documentElement.style;
    for (const k of Object.keys(COLOURS)) {
      const c = r.colours[k as ColourName];
      if (c) root.setProperty(`--${k}`, c); else root.removeProperty(`--${k}`);
    }
  }, [r.colours]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const at = e.target as HTMLElement;
      if (!isEditing() || !(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z" || at.isContentEditable || at.closest("input")) return;
      e.preventDefault();
      if (e.shiftKey) redo(); else undo();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  useEffect(() => { if (panel) drawer.current?.focus({ preventScroll: true }); }, [panel]);

  const done = () => { setEditing(false); requestAnimationFrame(() => begin.current?.focus()); };
  const Drawer = panel && DRAWERS[panel];

  return (
    <>
      <aside data-editor className={css.dock} data-on={on || undefined} onKeyDown={(e) => { if (e.key === "Escape" && panel) openPanel(null); }}>
        {on && !panel && <Hint />}
        {Drawer && (
          <div ref={drawer} className={css.panel} role="dialog" aria-label={panel} tabIndex={-1}>
            <div className={css.top}><h2>{panel}</h2><button className={css.close} onClick={() => openPanel(null)} aria-label="Close">×</button></div>
            <div className={css.body}><Drawer /></div>
            <p className={css.foot}>Gone when you close this tab.</p>
          </div>
        )}
        {on ? (
          <div className={css.bar} role="toolbar" aria-label="Edit the site">
            <button className={css.icon} onClick={undo} disabled={!canUndo()} aria-label="Undo"><Arrow /></button>
            <button className={css.icon} onClick={redo} disabled={!canRedo()} aria-label="Redo"><Arrow flip /></button>
            {PANELS.map((p) => <button key={p} aria-pressed={p === panel} onClick={() => openPanel(p === panel ? null : p)}>{p}</button>)}
            <button data-restore disabled={!changed} onClick={startOver} aria-label="Restore original">Restore<span> original</span></button>
            <button data-done onClick={done}>Done</button>
          </div>
        ) : (
          <div className={css.buttons}>
            <button ref={begin} className={css.toggle} onClick={() => setEditing(true)}>{changed ? "Edit" : "Make it yours"}</button>
            {changed && <button className={css.toggle} data-restore onClick={startOver}>Restore original</button>}
          </div>
        )}
      </aside>
      {on && <TextBar />}
    </>
  );
}

const Arrow = ({ flip }: { flip?: boolean }) => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden style={flip ? { scale: "-1 1" } : undefined}><path d="M9 5 4 10l5 5M4.500 10H14a5.500 5.500 0 0 1 0 11h-3" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** What to do now. Goes away by itself. */
function Hint() {
  const [gone, setGone] = useState(false);
  useEffect(() => { const id = setTimeout(() => setGone(true), 9000); return () => clearTimeout(id); }, []);
  return gone ? null : <p className={css.hint} role="status">Click any words and type. Click a yellow dot to change the thing under it. I chose all of it carefully. Go ahead.</p>;
}

function Colours() {
  const colours = useRemix((r) => r.colours), scenes = useRemix((r) => r.scenes);
  return (
    <>
      <div className={css.swatches}>
        {(Object.keys(COLOURS) as ColourName[]).map((k) => (
          <Swatch key={k} label={COLOUR_NAMES[k]} value={colours[k] ?? COLOURS[k]} onChange={(c) => change((r) => ({ ...r, colours: { ...r.colours, [k]: c } }))} />
        ))}
      </div>
      <p>Story backgrounds</p>
      <div className={css.swatches}>
        {SCENE_COLOURS.map((c, i) => <Swatch key={i} label={String(i + 1)} value={scenes[i] ?? c} onChange={(v) => change((r) => ({ ...r, scenes: { ...r.scenes, [i]: v } }))} />)}
      </div>
    </>
  );
}

function HeroDrawer() {
  const hero = useRemix((r) => r.hero), name = useRemix((r) => r.name);
  const set = (patch: Partial<Hero>) => change((r) => ({ ...r, hero: { ...r.hero, ...patch } }));
  return (
    <div className={css.hero}>
      <div className={css.face}><HeroFace hero={hero} /></div>
      <Line label="Name" value={name} max={24} onChange={(v) => change((r) => ({ ...r, name: v || " " }))} />
      <Choice label="The hero is a" options={GENDERS} value={hero.gender} onChange={(gender) => set({ gender })} />
      <div className={css.ticks}>
        <label><input type="checkbox" checked={hero.glasses} onChange={(e) => set({ glasses: e.target.checked })} /> Glasses</label>
      </div>
      <div className={css.swatches}>
        <Swatch label="Skin" value={hero.skin} onChange={(skin) => set({ skin })} />
        <Swatch label="Hair" value={hero.hairColour} onChange={(hairColour) => set({ hairColour })} />
        <Swatch label="Shirt" value={hero.shirt} onChange={(shirt) => set({ shirt })} />
      </div>
    </div>
  );
}
