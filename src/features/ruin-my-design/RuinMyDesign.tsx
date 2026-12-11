"use client";

import { useEffect, useRef, useState } from "react";
import { lettered, Word } from "@/features/remix";
import { DEMOS, ToyBox } from "@/features/shelf";
import { CopyLink } from "@/features/site";
import { play } from "@/features/sound";
import { unpack } from "@/lib/share";
import { fit, GOOD, isMess, judge, LIMITS, type Mess } from "./score";
import css from "./RuinMyDesign.module.css";

const SLIDERS = [["columns", "Columns"], ["text", "Text size"], ["round", "Round corners"], ["gap", "Empty space"]] as const;
const COLOURS = [["paper", "Background"], ["ink", "Words"], ["logoColour", "Logo"]] as const;
const within = (key: "split" | "logo", n: number) => Math.min(LIMITS[key][1], Math.max(LIMITS[key][0], Math.round(n)));
/** How wide the page being ruined thinks it is. */
const WIDTH = 1080;
const picking = () => "rewriting" in document.documentElement.dataset;

export function RuinMyDesign() {
  const [mess, setMess] = useState<Mess>(GOOD);
  const page = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ zoom: 1, height: 0 });
  const dragging = useRef<number | null>(null);

  useEffect(() => {
    const read = () => { void unpack(location.hash, isMess).then((m) => { if (m) setMess(m); }); };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  // Whatever happens to the page, all of it stays in the frame.
  useEffect(() => {
    const measure = () => {
      const { clientWidth: w, clientHeight: h } = frame.current!, tall = page.current!.offsetHeight;
      const zoom = fit({ w, h: innerWidth <= 860 ? Infinity : h }, { w: WIDTH, h: tall });
      setView((v) => (v.height === tall && Math.abs(v.zoom - zoom) < 0.002 ? v : { zoom, height: tall }));
    };
    const watch = new ResizeObserver(measure);
    watch.observe(frame.current!);
    watch.observe(page.current!);
    return () => watch.disconnect();
  }, []);

  const set = (change: Partial<Mess>) => setMess((m) => ({ ...m, ...change }));
  const { score, verdict, crimes } = judge(mess);

  const restore = () => { history.replaceState(null, "", location.pathname); setMess(GOOD); play("ding"); };
  const moveTo = (toy: number, spot: number) => setMess((m) => {
    const order = m.order.filter((x) => x !== toy);
    order.splice(Math.min(order.length, Math.max(0, spot)), 0, toy);
    return { ...m, order };
  });
  const resize = (toy: number, size: number) => setMess((m) => ({ ...m, sizes: m.sizes.map((s, i) => (i === toy ? Math.min(3, Math.max(1, size)) : s)) }));
  const hide = (toy: number) => { play("crash"); setMess((m) => ({ ...m, order: m.order.filter((x) => x !== toy) })); };

  const grab = (toy: number) => (e: React.PointerEvent) => {
    if (picking() || (e.pointerType !== "mouse" && !(e.target as HTMLElement).closest("[data-grip]"))) return;
    if ((e.target as HTMLElement).closest("[data-tool]")) return;
    dragging.current = toy;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const drag = (e: React.PointerEvent) => {
    if (dragging.current === null) return;
    const over = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-toy]");
    const target = over && Number(over.dataset.toy);
    if (typeof target === "number" && target !== dragging.current) moveTo(dragging.current, mess.order.indexOf(target));
  };
  const keys = (toy: number, spot: number) => (e: React.KeyboardEvent) => {
    const what = { ArrowLeft: () => moveTo(toy, spot - 1), ArrowRight: () => moveTo(toy, spot + 1), "+": () => resize(toy, mess.sizes[toy] + 1), "=": () => resize(toy, mess.sizes[toy] + 1), "-": () => resize(toy, mess.sizes[toy] - 1), Delete: () => hide(toy) }[e.key];
    if (what) { e.preventDefault(); what(); }
  };

  const moveSplit = (e: React.PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = page.current!.getBoundingClientRect();
    set({ split: within("split", ((e.clientX - box.left) / box.width) * 100) });
  };

  return (
    <div className={css.studio}>
      <div className={css.score} aria-live="polite">
        <p className={css.number}>{score}<span><Word k="rd.taste">out of 100 for taste</Word></span></p>
        <p className={css.verdict}>{verdict}</p>
        <ul>{crimes.slice(0, 3).map((c) => <li key={c}>{c}</li>)}</ul>
      </div>

      <div className={css.controls}>
        <button className={css.bigger} onClick={() => { play("bump"); setMess((m) => ({ ...m, logo: within("logo", m.logo + 1) })); }}><Word k="rd.bigger">Make the logo bigger</Word></button>
        {SLIDERS.map(([key, label]) => (
          <label key={key} className={css.slider}><Word k={`rd.${key}`}>{label}</Word>
            <input type="range" min={LIMITS[key][0]} max={LIMITS[key][1]} step={LIMITS[key][2]} value={mess[key]} onChange={(e) => set({ [key]: +e.target.value })} />
          </label>
        ))}
        <div className={css.colours}>
          {COLOURS.map(([key, label]) => <label key={key}><input type="color" value={mess[key]} onChange={(e) => set({ [key]: e.target.value })} /> <Word k={`rd.${key}`}>{label}</Word></label>)}
        </div>
        <p className={css.help}><Word k="rd.help">Drag the toys. Pull their corners. Move the line. On a keyboard: arrows, plus, minus, Delete.</Word></p>
        <p className={css.buttons}>
          <CopyLink k="rd.copy" data={mess}>Copy my mess</CopyLink>
          <button className="ticket" data-tone="paper" onClick={restore}><Word k="rd.restore">Restore good taste</Word></button>
        </p>
      </div>

      <div className={css.window}><div ref={frame} className={css.frame} tabIndex={0} role="region" aria-label="The page you are ruining">
        <div className={css.sheet} style={{ width: WIDTH * view.zoom, height: view.height * view.zoom }}><div
          ref={page} className={css.page}
          style={{ width: WIDTH, "--zoom": view.zoom, "--paper": mess.paper, "--toy-paper": mess.paper, "--ink": mess.ink, "--ink-soft": mess.ink, "--red": mess.logoColour, "--toy-radius": `${mess.round}px`, "--toy-text": mess.text, "--gap": `${mess.gap}px`, "--columns": mess.columns, "--logo": mess.logo, gridTemplateColumns: `${mess.split}% 1.25rem minmax(0, 1fr)` } as React.CSSProperties}
        >
          <p className={css.logo} style={{ "--loud": mess.ink } as React.CSSProperties}>{lettered("baWra11")}</p>
          <div className={css.side}>
            <h2><Word k="play.title">My toys. Wash your hands first.</Word></h2>
            <p><Word k="play.intro">Businesses paid for these ideas. I rebuilt them all from scratch, so you can break them without signing anything.</Word></p>
          </div>
          <div
            className={css.split} role="separator" tabIndex={0} aria-label="Divider" aria-orientation="vertical" aria-valuenow={mess.split} aria-valuemin={LIMITS.split[0]} aria-valuemax={LIMITS.split[1]}
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={moveSplit}
            onKeyDown={(e) => { const d = { ArrowLeft: -2, ArrowRight: 2 }[e.key]; if (d) { e.preventDefault(); set({ split: within("split", mess.split + d) }); } }}
          />
          <ul className={css.toys}>
            {mess.order.map((toy, spot) => (
              <li
                key={toy} data-toy={toy} style={{ gridColumn: `span ${Math.min(mess.sizes[toy], mess.columns)}` }}
                onPointerDown={grab(toy)} onPointerMove={drag} onPointerUp={() => { dragging.current = null; }} onPointerCancel={() => { dragging.current = null; }} onKeyDown={keys(toy, spot)}
              >
                <ToyBox demo={DEMOS[toy]} />
                <button data-grip className={css.grip} aria-label={`Move ${DEMOS[toy].name}`}>⠿</button>
                <button data-tool className={css.hide} aria-label={`Hide ${DEMOS[toy].name}`} onClick={() => hide(toy)}>×</button>
                <Corner name={DEMOS[toy].name} size={mess.sizes[toy]} onSize={(n) => resize(toy, n)} />
              </li>
            ))}
          </ul>
        </div></div>
      </div></div>
    </div>
  );
}

/** Pull it: every column's worth of distance is one step. A plain click goes round 1, 2, 3. */
function Corner({ name, size, onSize }: { name: string; size: number; onSize: (n: number) => void }) {
  const from = useRef<{ x: number; size: number; column: number; moved: boolean } | null>(null);
  return (
    <button
      data-tool className={css.corner} aria-label={`Resize ${name}`}
      onPointerDown={(e) => {
        e.stopPropagation();
        from.current = { x: e.clientX, size, column: e.currentTarget.parentElement!.getBoundingClientRect().width / size, moved: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => { const f = from.current; if (!f) return; const d = e.clientX - f.x; if (Math.abs(d) > 5) f.moved = true; if (f.moved) onSize(f.size + Math.round(d / Math.max(40, f.column))); }}
      onPointerCancel={() => { from.current = null; }}
      onClick={() => { if (!from.current?.moved) onSize(size === 3 ? 1 : size + 1); from.current = null; }}
    />
  );
}
