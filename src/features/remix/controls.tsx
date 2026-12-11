import { change, useRemix } from "./store";
import { originals } from "./Word";
import css from "./RemixPanel.module.css";

export function Swatch({ label, value, onChange }: { label: string; value: string; onChange: (c: string) => void }) {
  return <label className={css.swatch}><input type="color" value={value} onChange={(e) => onChange(e.target.value)} />{label}</label>;
}

export function Choice<T extends string>({ label, options, names, value, onChange }: { label: string; options: readonly T[]; names?: Record<T, string>; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset className={css.choice}>
      <legend>{label}</legend>
      {options.map((o) => (
        <label key={o}><input type="radio" name={label} checked={o === value} onChange={() => onChange(o)} /><span>{names?.[o] ?? o}</span></label>
      ))}
    </fieldset>
  );
}

/** One line of text. */
export function Line({ label, value, max, onChange, autoFocus }: { label: string; value: string; max: number; onChange: (v: string) => void; autoFocus?: boolean }) {
  return <label className={css.text}>{label}<input value={value} maxLength={max} autoFocus={autoFocus} onChange={(e) => onChange(e.target.value)} onFocus={(e) => e.target.select()} /></label>;
}

/** The same, for one of the site's own words. */
export function WordLine({ k, label, max }: { k: string; label: string; max: number }) {
  const mine = useRemix((r) => r.words[k]);
  return <Line label={label} value={mine ?? originals.get(k) ?? ""} max={max} onChange={(v) => change((r) => ({ ...r, words: { ...r.words, [k]: v } }))} />;
}
