"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { saveCard } from "@/features/card";
import { isEditing, RIDE_NAMES, Word, type RideName } from "@/features/remix";
import { play, SoundButton } from "@/features/sound";
import { STOPS } from "./copy";
import { Finder } from "./Finder";
import { emitAct, findCat, hasFound, live, onAct, onRewind, onSay, say, touched } from "./live";
import { CRASH_STOP, RUN_UP } from "./crash";
import { chain, EXTRA, glide } from "./glide";
import { EditLayer } from "./edit/EditLayer";
import { RIDES } from "./rides/garage";
import { driveOff, look, useGarage } from "./rides/store";
import { snapshot } from "./snapshot";
import { FIRST_REST, follow, measure, roll, stopRolling } from "./roll";
import { STOP_COUNT, STREET } from "./route";
import { Stills } from "./Stills";
import { ROADS } from "./stretch";
import css from "./Story.module.css";

const World = dynamic(() => import("./World"), { ssr: false });
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ACT_SOUNDS = ["pop", "pop", "bell", "shutter", "shutter", "pop", "ding", "ding", "pop", "pop", "ding"] as const;

/** Where in each stop the story rests when it drives itself. */
const REST = [FIRST_REST, 0.39, 0.5, 0.68, 0.55, 0.42, 0.55, 0.5, 0.34, 0.5, 0.75];
/** Where the extra road begins once the ride is through the loading page. */
const AFTER_PAGE = CRASH_STOP + 0.72;
/** What is said over the wreck. */
const WRECKS = ["It worked before. It works after. What happened in between is called research.", "Broken in half a second, fixed in two. Your last agency needed a Gantt chart.", "No screws left over this time. I honestly don't know why either."];
const REBUILDS = 3;
const SMASH = 0, CARD = 4, LAST = STOP_COUNT - 1;

const canDo3D = () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext(); // a browser only allows so many at once
    return !!gl;
  } catch { return false; }
};

/** Reports when the 3D world breaks, for any reason. */
class Safe extends Component<{ onBreak: () => void; children: React.ReactNode }, { broke: boolean }> {
  state = { broke: false };
  static getDerivedStateFromError() { return { broke: true }; }
  componentDidCatch() { this.props.onBreak(); }
  render() { return this.state.broke ? null : this.props.children; }
}

export function Story() {
  const root = useRef<HTMLElement>(null);
  const road = useRef<HTMLDivElement>(null);
  const handing = useRef(false), wrecks = useRef(0);
  const [mode, setMode] = useState<"deciding" | "3d" | "still">("deciding");
  const [awake, setAwake] = useState(true);
  const [world, setWorld] = useState(0);
  const broken = useRef({ times: 0, last: 0 });

  useEffect(() => setMode(canDo3D() ? "3d" : "still"), []);

  // Scroll position is the whole timeline. (A layout effect: it stops in the same breath as the page goes.)
  useLayoutEffect(() => {
    if (mode !== "3d") return;
    let frame = 0;
    const panels = [...road.current!.querySelectorAll<HTMLElement>("[data-panel]")];
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const box = road.current!.getBoundingClientRect();
      live.target = clamp01(measure(road.current!, STOP_COUNT).at / STOP_COUNT);
      const { stop, local } = live.pose;
      panels.forEach((panel, i) => {
        const show = i === stop ? clamp01((local - (i ? 0.1 : -0.1)) / 0.1) * (i === LAST ? 1 : 1 - clamp01((local - 0.8) / 0.08)) : 0;
        panel.style.opacity = String(box.top > innerHeight * 0.5 ? 0 : show);
        panel.style.visibility = show > 0.02 ? "visible" : "hidden";
      });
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

  /** Graphics cards drop 3D pictures now and then: too many tabs, a laptop waking up. Build it again, and only show the still pictures if it keeps happening. */
  const rebuild = useCallback(() => {
    const b = broken.current, now = performance.now();
    b.times = now - b.last < 60_000 ? b.times + 1 : 1;
    b.last = now;
    if (b.times > REBUILDS) return setMode("still");
    const again = () => setWorld((n) => n + 1);
    setTimeout(() => (document.hidden ? addEventListener("visibilitychange", again, { once: true }) : again()), 400);
  }, []);

  const driveTo = (stop: number, from?: number) => roll(road.current!, STOP_COUNT, stop + REST[stop], from);
  const act = (i: number) => {
    play(ACT_SOUNDS[i]);
    emitAct(i);
    if (i === SMASH) return; // heard below
    if (i === LAST) return takeItOut();
    if (i === CARD) return handOver();
    next(i);
  };
  // Or somebody taps the ride itself.
  useEffect(() => onAct(SMASH, () => { say(SMASH, WRECKS[wrecks.current++ % WRECKS.length]); next(SMASH); }), []);
  /** On to the next stop, with more road on the way, so that what was just said can be read. */
  const next = (i: number) => {
    const from = measure(road.current!, STOP_COUNT).at, to = i + 1 + REST[i + 1];
    live.road = ROADS[i];
    const tour = (set: number, open: number) => glide(set, to, ROADS[i] ? { at: Math.max(set, open), long: ROADS[i] / STREET, done: live.stretch } : undefined);
    const late = i === CRASH_STOP && !live.ramming && live.pose.local > RUN_UP;
    follow(road.current!, STOP_COUNT, late ? chain(glide(from, i + RUN_UP), tour(i + RUN_UP, AFTER_PAGE)) : tour(from, i === CRASH_STOP ? AFTER_PAGE : from));
  };
  /** The business card. The bus waits until the save window is closed, then drives on, unless the visitor already has. */
  const handOver = async () => {
    if (handing.current) return;
    handing.current = true;
    stopRolling();
    const took = await saveCard(await snapshot()).catch(() => null);
    handing.current = false;
    if (live.pose.stop !== CARD) return;
    say(CARD, took ? "Saved. We've now met, legally speaking." : took === null ? "Your browser refused my card. We have both been rejected by software now." : "You declined something free. A negotiator. Good, I was worried this would be easy.");
    next(CARD);
  };
  /** The whole journey again, in the ride on the turntable. */
  const takeItOut = () => {
    const page = root.current!.dataset;
    page.leaving = "";
    setTimeout(() => {
      driveOff();
      look({ place: 0, picked: false });
      scrollTo({ top: scrollY + road.current!.getBoundingClientRect().top, behavior: "instant" });
      live.progress = live.target = 0;
      delete page.leaving;
      driveTo(0, 0);
    }, 500);
  };
  const start = () => {
    if (mode === "3d") driveTo(0);
    else road.current!.scrollIntoView();
  };

  return (
    <main ref={root} id="story" className={css.story}>
      {mode === "3d" && (
        <div className={css.sky} aria-hidden>
          <div className={css.world}>
            <Safe key={world} onBreak={rebuild}><World page={root} awake={awake} onLost={rebuild} /></Safe>
          </div>
        </div>
      )}
      <Opening start={start} />
      {mode === "3d" && <EditLayer page={root} />}

      <div ref={road} className={mode === "still" ? undefined : css.road} style={mode === "still" ? undefined : { height: `${(STOP_COUNT + EXTRA) * 110}svh` }}>
        {mode === "still" ? <Stills /> : (
          <div className={css.window}>
            <Finder />
            {STOPS.map((s, i) => (
              <section key={s.name} data-panel className={css.panel} data-dark={s.dark || undefined}>
                <p className={css.stop}><b>{i + 1}</b> <Word k={`stop${i + 1}.name`}>{s.name}</Word></p>
                <h2 className={css.line} data-long={s.line.length > 55 || undefined}><Word k={`stop${i + 1}.line`}>{s.line}</Word></h2>
                {i === LAST && <Rides />}
                <Act stop={i} tone={i === LAST ? "paper" : s.dark ? "yellow" : "red"} onPress={() => act(i)}><Word k={`stop${i + 1}.action`}>{s.action}</Word></Act>
                <button className={css.catButton} onClick={() => findCat(i, hasFound(i, "posto") ? "sorse" : "posto")}>Find the cats</button>
                {i === LAST && (
                  <p className={css.exits}>
                    <Link className="ticket" href="#toys"><Word k="stop11.play">Play with my toys</Word></Link>
                    <Link className="ticket" data-tone="red" href="#hire"><Word k="stop11.hire">Fine, hire me</Word></Link>
                  </p>
                )}
                <Said stop={i} />
              </section>
            ))}
            <p className={css.corner}>
              <SoundButton className={css.sound} />
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

/** A stop's button. Once pressed it gives its place to the answer, until you scroll back. */
function Act({ stop, tone, onPress, children }: { stop: number; tone: string; onPress: () => void; children: React.ReactNode }) {
  const [used, setUsed] = useState(false);
  useEffect(() => onAct(stop, () => setUsed(true)), [stop]);
  useEffect(() => onRewind(stop, () => setUsed(false)), [stop]);
  return <button className={`ticket ${css.act}`} data-tone={tone} data-used={used || undefined} onClick={onPress}>{children}</button>;
}

/** What a stop says back. On its own, so that a joke never redraws the world. */
function Said({ stop }: { stop: number }) {
  const [text, setText] = useState("");
  useEffect(() => onSay((at, said) => { if (at === stop) setText(said); }), [stop]);
  return <p className={css.said} aria-live="polite">{text && <Word key={text} k={`said.${text}`}>{text}</Word>}</p>;
}

/** Pick what the turntable shows. */
function Rides() {
  const { driving, four, place, picked } = useGarage();
  const pick = (name: RideName, next: { place: number; picked: boolean }) => { touched(LAST); look(next); say(LAST, RIDES[name].say); play("ding"); };
  return (
    <div className={css.rides} role="group" aria-label="Pick a ride">
      {[driving, ...four].map((name, i) => (
        <button key={i} aria-pressed={i ? picked && i === place + 1 : !picked} onClick={() => pick(name, i ? { place: i - 1, picked: true } : { place, picked: false })}><Word k={`ride.${name}`}>{RIDE_NAMES[name]}</Word></button>
      ))}
    </div>
  );
}

/** Pull the toy back and let go. */
function Opening({ start }: { start: () => void }) {
  const drag = useRef<number | null>(null);

  /** Moves the bus between rolling and pulled back. `ease` goes from 0 to 1. */
  const spring = (to: number, ms: number, ease: (t: number) => number, then?: () => void) => {
    const from = live.pull, began = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - began) / ms));
      live.pull = from + (to - from) * ease(t);
      if (t < 1) requestAnimationFrame(step); else then?.();
    };
    requestAnimationFrame(step);
  };
  // It shoots off, and by the time the spring has run down the drive has taken over: no gap in between.
  const go = () => { spring(0, 800, (t) => 1 - (1 - t) ** 3); start(); };

  return (
    <section
      className={css.opening}
      onPointerDown={(e) => { if ((e.target as HTMLElement).closest("button") || isEditing()) return; drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { if (drag.current !== null) live.pull = clamp01((drag.current - e.clientX) / (innerWidth * 0.25)); }}
      onPointerUp={() => { if (drag.current !== null && live.pull > 0.15) go(); else live.pull = 0; drag.current = null; }}
      onPointerCancel={() => { drag.current = null; live.pull = 0; }}
    >
      <h1 className={css.title}><Word k="opening.title">Some assembly required.</Word></h1>
      <p className={`hand ${css.intro}`}><Word k="opening.intro">{"I'm {name}. I build websites and apps. I'd call them excellent, but I'm biased, so I got a bicycle to vouch for me."}</Word></p>
      <button className="ticket" data-tone="red" onClick={() => spring(1, 320, (t) => t * (2 - t), go)}><Word k="opening.pull">Hold me back. It has been tried.</Word></button>
    </section>
  );
}
