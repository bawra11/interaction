"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState } from "react";
import { Word } from "@/features/remix";
import { play, SoundButton } from "@/features/sound";
import { STOPS } from "./copy";
import { emitAct, findCat, live, onSay } from "./live";
import { roll, stopRolling } from "./roll";
import { STOP_COUNT } from "./route";
import { Stills } from "./Stills";
import css from "./Story.module.css";

const World = dynamic(() => import("./World"), { ssr: false });
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ACT_SOUNDS = ["crash", "pop", "bell", "shutter", "shutter", "pop", "ding", "ding", "pop", "pop", "ding"] as const;

/** Where in each stop the story rests when it drives itself, and how long a button's trick gets before it drives on. */
const REST = [0.42, 0.62, 0.5, 0.6, 0.5, 0.5, 0.55, 0.5, 0.4, 0.5, 0.75];
const WATCH = [1600, 1800, 1600, 1600, 1800, 2200, 2200, 2800, 2600, 3200];

const canDo3D = () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; }
};

/** If the 3D world breaks for any reason, the pictures take over. */
class Safe extends Component<{ onBreak: () => void; children: React.ReactNode }, { broke: boolean }> {
  state = { broke: false };
  static getDerivedStateFromError() { return { broke: true }; }
  componentDidCatch() { this.props.onBreak(); }
  render() { return this.state.broke ? null : this.props.children; }
}

export function Story() {
  const root = useRef<HTMLElement>(null);
  const road = useRef<HTMLDivElement>(null);
  const bumps = useRef<HTMLSpanElement>(null);
  const [mode, setMode] = useState<"deciding" | "3d" | "still">("deciding");
  const [awake, setAwake] = useState(true);
  const [said, setSaid] = useState<Record<number, string>>({});

  useEffect(() => setMode(canDo3D() ? "3d" : "still"), []);
  useEffect(() => onSay((stop, text) => setSaid((s) => ({ ...s, [stop]: text }))), []);

  // Scroll position is the whole timeline.
  useEffect(() => {
    if (mode !== "3d") return;
    let frame = 0, bumped = live.pose.bumps;
    const panels = [...road.current!.querySelectorAll<HTMLElement>("[data-panel]")];
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const box = road.current!.getBoundingClientRect();
      live.target = clamp01(-box.top / (box.height - innerHeight));
      const { stop, local } = live.pose;
      panels.forEach((panel, i) => {
        const show = i === stop ? clamp01((local - (i ? 0.05 : -0.1)) / 0.1) * (i === STOP_COUNT - 1 ? 1 : 1 - clamp01((local - 0.8) / 0.08)) : 0;
        panel.style.opacity = String(box.top > innerHeight * 0.5 ? 0 : show);
        panel.style.visibility = show > 0.02 ? "visible" : "hidden";
      });
      if (live.pose.bumps !== bumped) {
        if (live.pose.bumps === bumped + 1) play("bump");
        bumped = live.pose.bumps;
        bumps.current!.textContent = String(bumped);
      }
    };
    loop();
    return () => cancelAnimationFrame(frame);
  }, [mode]);

  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setAwake(e.isIntersecting));
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, []);

  useEffect(() => stopRolling, []);

  const restAt = (stop: number) => {
    const box = road.current!.getBoundingClientRect();
    return scrollY + box.top + (box.height - innerHeight) * ((stop + REST[stop]) / STOP_COUNT);
  };
  const act = (i: number) => {
    play(ACT_SOUNDS[i]);
    emitAct(i);
    if (i < STOP_COUNT - 1) roll(() => restAt(i + 1), { wait: WATCH[i] });
  };
  const start = () => {
    if (mode === "3d") roll(() => restAt(0), { seconds: 1.6 });
    else road.current!.scrollIntoView();
  };

  return (
    <main ref={root} className={css.story}>
      {mode === "3d" && (
        <div className={css.sky} aria-hidden>
          <div className={css.world}>
            <Safe onBreak={() => setMode("still")}><World page={root} awake={awake} onLost={() => setMode("still")} /></Safe>
          </div>
        </div>
      )}
      <Opening start={start} />

      <div ref={road} className={mode === "still" ? undefined : css.road} style={mode === "still" ? undefined : { height: `${STOP_COUNT * 110}svh` }}>
        {mode === "still" ? <Stills /> : (
          <div className={css.window}>
            {STOPS.map((s, i) => (
              <section key={s.name} data-panel className={css.panel} data-dark={s.dark || undefined}>
                <p className={css.stop}><b>{i + 1}</b> <Word k={`stop${i + 1}.name`}>{s.name}</Word></p>
                <h2 className={css.line} data-long={s.line.length > 55 || undefined}><Word k={`stop${i + 1}.line`}>{s.line}</Word></h2>
                <button className="ticket" data-tone={i === STOP_COUNT - 1 ? "paper" : s.dark ? "yellow" : "red"} onClick={() => act(i)}><Word k={`stop${i + 1}.action`}>{s.action}</Word></button>
                <button className={css.catButton} onClick={() => findCat(i)}>Find the cat</button>
                {i === STOP_COUNT - 1 && (
                  <p className={css.exits}>
                    <a className="ticket" href="#toys"><Word k="stop11.play">Play with my toys</Word></a>
                    <a className="ticket" data-tone="red" href="#hire"><Word k="stop11.hire">Fine, hire me</Word></a>
                  </p>
                )}
                <p className={css.said} aria-live="polite">{said[i]}</p>
              </section>
            ))}
            <p className={css.score}>
              <span className={css.count}><Word k="score.bumps">Bumps:</Word> <span ref={bumps}>0</span>. <Word k="score.crashes">Crashes: 0.</Word></span>
              <SoundButton className={css.sound} />
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

/** Pull the toy back and let go. */
function Opening({ start }: { start: () => void }) {
  const drag = useRef<number | null>(null);

  const go = () => {
    const from = live.pull, letGo = performance.now();
    const unwind = (now: number) => {
      const t = Math.min(1, (now - letGo) / 260);
      live.pull = from * (1 - t * t);
      if (t < 1) requestAnimationFrame(unwind);
    };
    requestAnimationFrame(unwind);
    start();
  };

  return (
    <section
      className={css.opening}
      onPointerDown={(e) => { if ((e.target as HTMLElement).closest("button") || "rewriting" in document.documentElement.dataset) return; drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { if (drag.current !== null) live.pull = clamp01((drag.current - e.clientX) / (innerWidth * 0.25)); }}
      onPointerUp={() => { if (drag.current !== null && live.pull > 0.15) go(); else live.pull = 0; drag.current = null; }}
      onPointerCancel={() => { drag.current = null; live.pull = 0; }}
    >
      <h1 className={css.title}><Word k="opening.title">Some assembly required.</Word></h1>
      <p className={`hand ${css.intro}`}><Word k="opening.intro">{"I'm {name}. I build websites and apps, and I'm better at it than I am at being modest. This toy bus will explain."}</Word></p>
      <button className="ticket" data-tone="red" onClick={() => { live.pull = 1; setTimeout(go, 320); }}><Word k="opening.pull">Pull me back. It only makes me faster.</Word></button>
    </section>
  );
}
