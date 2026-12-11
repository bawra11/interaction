"use client";

import { useEffect, useRef, useState } from "react";
import { HeroFace } from "./HeroFace";
import { change, startOver, useRemix } from "./store";
import { COLOURS, GENDERS, HAIRS, isChanged, PRESETS, SCENE_COLOURS, type ColourName, type Hero, type Remix } from "./tokens";
import { originals } from "./Word";
import css from "./RemixPanel.module.css";

const TABS = ["Words", "Colours", "Hero", "Ride"] as const;
const COLOUR_NAMES: Record<ColourName, string> = { paper: "Paper", rule: "Lines", margin: "Margin", ink: "Ink", red: "Red", yellow: "Yellow" };

/** A drawer of controls that let a visitor turn the site into their own, for this session. */
export function RemixPanel() {
  const r = useRemix();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Hero");
  const [picked, setPicked] = useState<{ k: string; ink: string } | null>(null);
  const changed = isChanged(r);
  const rewriting = open && tab === "Words";
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = document.documentElement.style;
    for (const k of Object.keys(COLOURS)) {
      const c = r.colours[k as ColourName];
      if (c) root.setProperty(`--${k}`, c); else root.removeProperty(`--${k}`);
    }
  }, [r.colours]);

  // While the Words tab is open, tapping any text picks it instead of using it.
  useEffect(() => {
    if (!rewriting) return;
    const root = document.documentElement;
    root.dataset.rewriting = "";
    const find = (e: Event) => {
      const at = e.target as HTMLElement;
      if (!at.closest || at.closest("[data-remix-panel]")) return null;
      return at.closest<HTMLElement>("[data-word]") ?? at.closest("button, a")?.querySelector<HTMLElement>("[data-word]") ?? null;
    };
    const onClick = (e: Event) => {
      const word = find(e);
      if (!word) return;
      e.preventDefault();
      e.stopPropagation();
      setPicked({ k: word.dataset.word!, ink: hex(getComputedStyle(word).color) });
    };
    addEventListener("click", onClick, true);
    return () => { removeEventListener("click", onClick, true); delete root.dataset.rewriting; };
  }, [rewriting]);

  const close = () => { setOpen(false); setPicked(null); toggle.current?.focus(); };
  const set = (patch: Partial<Remix>) => change((now) => ({ ...now, ...patch }));
  const setHero = (patch: Partial<Hero>) => set({ hero: { ...r.hero, ...patch } });

  return (
    <aside data-remix-panel className={css.dock} onKeyDown={(e) => { if (e.key === "Escape" && open) close(); }}>
      {open && (
        <div className={css.panel} role="dialog" aria-label="Make it yours">
          <div className={css.top}>
            <h2>Fine. Redecorate.</h2>
            <button className={css.close} onClick={close} aria-label="Close">×</button>
          </div>
          <div className={css.tabs} role="tablist">
            {TABS.map((t) => <button key={t} role="tab" aria-selected={t === tab} onClick={() => { setTab(t); setPicked(null); }}>{t}</button>)}
          </div>

          <div className={css.body}>
            {tab === "Words" && (picked ? (
              <WordEditor key={picked.k} k={picked.k} ink={picked.ink} r={r} set={set} done={() => setPicked(null)} />
            ) : (
              <p>Tap any words on the page to rewrite or recolour them. I chose each one carefully. Go ahead.</p>
            ))}

            {tab === "Colours" && (
              <>
                <div className={css.swatches}>
                  {(Object.keys(COLOURS) as ColourName[]).map((k) => (
                    <Swatch key={k} label={COLOUR_NAMES[k]} value={r.colours[k] ?? COLOURS[k]} onChange={(c) => set({ colours: { ...r.colours, [k]: c } })} />
                  ))}
                </div>
                <p>Story backgrounds</p>
                <div className={css.swatches}>
                  {SCENE_COLOURS.map((c, i) => <Swatch key={i} label={String(i + 1)} value={r.scenes[i] ?? c} onChange={(v) => set({ scenes: { ...r.scenes, [i]: v } })} />)}
                </div>
              </>
            )}

            {tab === "Hero" && (
              <div className={css.hero}>
                <div className={css.face}><HeroFace hero={r.hero} /></div>
                <label className={css.text}>Name<input value={r.name} maxLength={24} onChange={(e) => set({ name: e.target.value || " " })} onFocus={(e) => e.target.select()} /></label>
                <Choice label="The hero is a" options={GENDERS} value={r.hero.gender} onChange={(gender) => setHero({ gender, ...PRESETS[gender] })} />
                <Choice label="Hair" options={HAIRS} value={r.hero.hair} onChange={(hair) => setHero({ hair })} />
                <div className={css.ticks}>
                  <label><input type="checkbox" checked={r.hero.glasses} onChange={(e) => setHero({ glasses: e.target.checked })} /> Glasses</label>
                  <label><input type="checkbox" checked={r.hero.beard} onChange={(e) => setHero({ beard: e.target.checked })} /> Beard</label>
                </div>
                <div className={css.swatches}>
                  <Swatch label="Skin" value={r.hero.skin} onChange={(skin) => setHero({ skin })} />
                  <Swatch label="Hair" value={r.hero.hairColour} onChange={(hairColour) => setHero({ hairColour })} />
                  <Swatch label="Shirt" value={r.hero.shirt} onChange={(shirt) => setHero({ shirt })} />
                </div>
              </div>
            )}

            {tab === "Ride" && (
              <>
                <label className={css.text}>Bus number<input value={r.bus.number} maxLength={4} onChange={(e) => set({ bus: { ...r.bus, number: e.target.value || " " } })} onFocus={(e) => e.target.select()} /></label>
                <div className={css.swatches}>
                  <Swatch label="Paint" value={r.bus.body} onChange={(body) => set({ bus: { ...r.bus, body } })} />
                  <Swatch label="Bus stripe" value={r.bus.stripe} onChange={(stripe) => set({ bus: { ...r.bus, stripe } })} />
                </div>
              </>
            )}
          </div>

          <div className={css.foot}>
            <p>Gone when you close this tab.</p>
          </div>
        </div>
      )}
      <div className={css.buttons}>
        {changed && !open && <button className={css.toggle} onClick={() => setOpen(true)}>Edit</button>}
        {changed
          ? <button ref={toggle} className={css.toggle} data-restore onClick={() => { startOver(); setPicked(null); }}>Restore original</button>
          : <button ref={toggle} className={css.toggle} aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}>Make it yours</button>}
      </div>
    </aside>
  );
}

function WordEditor({ k, ink, r, set, done }: { k: string; ink: string; r: Remix; set: (p: Partial<Remix>) => void; done: () => void }) {
  const without = (from: Record<string, string>) => Object.fromEntries(Object.entries(from).filter(([key]) => key !== k));
  return (
    <div className={css.editor}>
      <label className={css.text}>Your version
        <textarea autoFocus rows={3} maxLength={300} value={r.words[k] ?? originals.get(k) ?? ""} onChange={(e) => set({ words: { ...r.words, [k]: e.target.value } })} />
      </label>
      <div className={css.row}>
        <Swatch label="Text colour" value={r.inks[k] ?? ink} onChange={(c) => set({ inks: { ...r.inks, [k]: c } })} />
        <button className={css.reset} onClick={() => { set({ words: without(r.words), inks: without(r.inks) }); done(); }}>Put it back</button>
        <button className={css.reset} onClick={done}>Done</button>
      </div>
    </div>
  );
}

function Swatch({ label, value, onChange }: { label: string; value: string; onChange: (c: string) => void }) {
  return <label className={css.swatch}><input type="color" value={value} onChange={(e) => onChange(e.target.value)} />{label}</label>;
}

function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset className={css.choice}>
      <legend>{label}</legend>
      {options.map((o) => (
        <label key={o}><input type="radio" name={label} checked={o === value} onChange={() => onChange(o)} /><span>{o}</span></label>
      ))}
    </fieldset>
  );
}

const hex = (rgb: string) => "#" + (rgb.match(/\d+(\.\d+)?/g) ?? ["0", "0", "0"]).slice(0, 3).map((n) => Math.round(+n).toString(16).padStart(2, "0")).join("");
