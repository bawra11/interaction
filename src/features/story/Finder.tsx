"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { Word } from "@/features/remix";
import css from "./Finder.module.css";
import { apertureAt, EXPOSURE, FRAMES, focalAt, frameAt, locked, openFor, shutterAt, zoomAt } from "./lens";
import { live, onAct } from "./live";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const during = (local: number) => clamp01((local - 0.16) / 0.06) * (1 - clamp01((local - 0.84) / 0.05));
/** Nothing left to look at on the extra road. */
const here = () => 1 - clamp01((live.stretch - 0.12) / 0.1);

/** Looking through the camera at stop 4: the numbers are worked out, the box follows the face. */
function Viewfinder() {
  const box = useRef<HTMLDivElement>(null), find = useRef<Record<string, HTMLElement | null>>({});
  const left = useRef(989);
  const spot = (name: string) => (el: HTMLElement | null) => { find.current[name] = el; };

  useEffect(() => onAct(3, () => { left.current -= 1; }), []);
  useLayoutEffect(() => {
    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const { stop, local } = live.pose, on = stop === 3 ? during(local) * here() : 0, f = find.current, root = box.current!;
      root.style.opacity = String(on);
      root.style.visibility = on ? "visible" : "hidden";
      if (!on) return;
      const zoom = zoomAt(local), ok = locked(local), { left: x0, top: y0, width, height } = root.getBoundingClientRect();
      f.focal!.textContent = `${focalAt(zoom)} mm`;
      f.shutter!.textContent = `1/${shutterAt(zoom)}`;
      f.aperture!.textContent = `f/${apertureAt(zoom).toFixed(1)}`;
      f.left!.textContent = String(left.current).padStart(4, "0");
      f.knob!.style.left = `${zoom * 100}%`;
      f.needle!.style.left = `${50 + Math.sin(local * 14) * (ok ? 2 : 16)}%`;
      // Hunting, the box can't make up its mind.
      const lost = ok ? 0 : Math.sin(local * 260) * 14, x = Math.min(width - 50, Math.max(50, live.face.x * innerWidth - x0)), y = Math.min(height - 70, Math.max(50, live.face.y * innerHeight - y0));
      f.face!.style.transform = `translate(${x + lost}px, ${y}px) translate(-50%, -50%) scale(${1 + Math.abs(lost) / 60})`;
      root.toggleAttribute("data-locked", ok);
    };
    loop();
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div ref={box} className={css.finder} aria-hidden>
      <i className={css.thirds} />
      <div ref={spot("face")} className={css.face}><span className={css.hunting}><Word k="finder.hunting">Hunting</Word></span><span className={css.found}><Word k="finder.found">Good side found</Word></span></div>
      <p className={css.top}><span><Word k="finder.mode">M</Word></span><span><Word k="finder.raw">RAW</Word></span><span ref={spot("left")}>0989</span><i className={css.battery} /></p>
      <div className={css.zoom}><span><Word k="finder.wide">W</Word></span><i className={css.track}><i ref={spot("knob")} /></i><span><Word k="finder.long">T</Word></span><b ref={spot("focal")}>27 mm</b></div>
      <p className={css.bottom}>
        <span ref={spot("shutter")}>1/60</span><span ref={spot("aperture")}>f/2.8</span><span><Word k="finder.iso">ISO 100</Word></span>
        <i className={css.meter}><i ref={spot("needle")} /></i>
        <svg className={css.histogram} viewBox="0 0 64 24"><path d="M0 24V20L4 17 9 19 14 12 19 15 24 6 29 9 34 3 40 10 45 8 50 15 56 14 60 20 64 22V24Z" /></svg>
      </p>
    </div>
  );
}

/** The bars at stop 5: one thirty-second exposure after another, which is how a time-lapse is made. */
function Slate() {
  const box = useRef<HTMLDivElement>(null), time = useRef<HTMLSpanElement>(null), frames = useRef<HTMLSpanElement>(null), line = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const { stop, local } = live.pose, on = stop === 4 ? during(local) : 0, open = openFor(local);
      box.current!.style.opacity = String(on);
      box.current!.style.visibility = on ? "visible" : "hidden";
      if (!on) return;
      time.current!.textContent = open.toFixed(1).padStart(4, "0");
      frames.current!.textContent = String(frameAt(local)).padStart(3, "0");
      line.current!.style.width = `${(open / EXPOSURE) * 100}%`;
    };
    loop();
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div ref={box} className={css.slate} aria-hidden>
      <p className={css.above}><span className={css.rec}><Word k="slate.rec">REC</Word></span><span><Word k="slate.scene">Scene 5, take 11</Word></span><span className={css.wide}><Word k="slate.frame">Frame</Word> <span ref={frames}>000</span> / {FRAMES}</span></p>
      <p className={css.below}><span><Word k="slate.bulb">Bulb</Word> <span ref={time}>00.0</span> s</span><span><Word k="slate.stop">f/11</Word></span><span><Word k="slate.iso">ISO 100</Word></span><span className={css.wide}><Word k="slate.lens">35 mm</Word></span><span><Word k="slate.light">3200 K</Word></span><span className={css.wide}><Word k="slate.shape">2.39 : 1</Word></span><i ref={line} className={css.open} /></p>
    </div>
  );
}

export const Finder = () => <><Viewfinder /><Slate /></>;
