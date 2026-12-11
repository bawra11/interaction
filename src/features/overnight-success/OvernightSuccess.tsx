"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRemix, Word } from "@/features/remix";
import { play } from "@/features/sound";
import { fromPhoto } from "./colours";
import { drawPoster, H, spill, standIn, W, type View } from "./draw";
import type { Genre } from "./films";
import css from "./OvernightSuccess.module.css";

const GENRES: { id: Genre; name: string }[] = [{ id: "action", name: "Mass action" }, { id: "art", name: "Art house" }, { id: "horror", name: "Horror" }];
const CENTRE: View = { x: 0.5, y: 0.35, zoom: 1 };

export function OvernightSuccess() {
  const remixName = useRemix().name;
  const [name, setName] = useState<string | null>(null);
  const [genre, setGenre] = useState<Genre>("action");
  const [take, setTake] = useState(0);
  const [photo, setPhoto] = useState<HTMLCanvasElement | null>(null);
  const [view, setView] = useState(CENTRE);
  const [told, setTold] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const poster = useRef<HTMLCanvasElement>(null);
  const hold = useRef<{ x: number; y: number; view: View } | null>(null);
  const star = name ?? remixName;

  useEffect(() => { setPhoto(standIn()); }, []);

  const inks = useMemo(() => {
    if (!photo) return null;
    const small = document.createElement("canvas");
    small.width = small.height = 64;
    const c = small.getContext("2d", { willReadFrequently: true })!;
    c.drawImage(photo, 0, 0, 64, 64);
    return fromPhoto(c.getImageData(0, 0, 64, 64).data);
  }, [photo]);

  useEffect(() => {
    if (!photo || !inks) return;
    let stale = false;
    const text = getComputedStyle(document.body).fontFamily;
    const fonts = { text, display: `${getComputedStyle(document.documentElement).getPropertyValue("--font-display")}, ${text}` };
    const draw = () => { if (!stale && poster.current) drawPoster(poster.current.getContext("2d")!, { photo, view, name: star, genre, take, inks, fonts }); };
    draw();
    void Promise.all([document.fonts.load(`700 40px ${text}`, star), document.fonts.load(`500 40px ${text}`, star), document.fonts.load(`400 90px ${fonts.display}`, star)]).then(draw, () => {});
    return () => { stale = true; };
  }, [photo, inks, view, star, genre, take]);

  const take1 = async (file: File | undefined) => {
    if (!file) return;
    try {
      const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
      const k = Math.min(1, 1800 / Math.max(picture.width, picture.height));
      const copy = document.createElement("canvas");
      copy.width = Math.max(1, Math.round(picture.width * k));
      copy.height = Math.max(1, Math.round(picture.height * k));
      copy.getContext("2d")!.drawImage(picture, 0, 0, copy.width, copy.height);
      picture.close();
      setPhoto(copy);
      setView(CENTRE);
      setTold(null);
      play("shutter");
    } catch {
      setTold(/hei[cf]/i.test(file.name + file.type)
        ? "This browser can't open iPhone photos. Save it as a JPG first. Apple calls this an ecosystem."
        : "That isn't a picture. I can make you famous, not fictional.");
    }
  };

  const frame = genre === "art" ? [570, 720] : genre === "action" ? [W, 1060] : [W, 1240];
  const drag = (e: React.PointerEvent) => {
    const h = hold.current;
    if (!h || !photo) return;
    const k = W / e.currentTarget.clientWidth, s = spill(photo, frame[0], frame[1], h.view.zoom);
    const move = (start: number, by: number, room: number) => (room < 1 ? start : Math.min(1, Math.max(0, start - (by * k) / room)));
    setView({ ...h.view, x: move(h.view.x, e.clientX - h.x, s.w), y: move(h.view.y, e.clientY - h.y, s.h) });
  };

  const save = () => {
    play("ding");
    poster.current!.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "overnight-success.jpg";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }, "image/jpeg", 0.92);
  };

  return (
    <div className={css.studio} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void take1(e.dataTransfer.files[0]); }} data-over={over || undefined}>
      <div className={css.form}>
        <label className={`ticket ${css.file}`}><Word k="os.photo">Pick your best side</Word><input type="file" accept="image/*" onChange={(e) => { void take1(e.target.files?.[0]); e.target.value = ""; }} /></label>
        <p className={css.note}><Word k="os.private">Your photo never leaves your phone. I've seen what fame does.</Word></p>
        <p className={css.told} role="alert">{told}</p>
        <label className={css.field}><Word k="os.name">The star's name</Word><input maxLength={60} value={star} onChange={(e) => setName(e.target.value)} /></label>
        <div className={css.genres} role="group" aria-label="Genre">{GENRES.map((g) => <button key={g.id} aria-pressed={genre === g.id} onClick={() => { play("shutter"); setGenre(g.id); }}><Word k={`os.${g.id}`}>{g.name}</Word></button>)}</div>
        <label className={css.field}><Word k="os.zoom">Closer to the ego</Word><input type="range" min={1} max={3} step={0.02} value={view.zoom} onChange={(e) => setView({ ...view, zoom: +e.target.value })} /></label>
        <p className={css.buttons}>
          <button className="ticket" data-tone="paper" onClick={() => { play("pop"); setTake(take + 1); }}><Word k="os.again">Rewrite the film</Word></button>
          <button className="ticket" data-tone="ink" onClick={save}><Word k="os.save">Save poster</Word></button>
        </p>
      </div>
      <canvas
        ref={poster} className={css.poster} width={W} height={H} role="img" aria-label={`Film poster starring ${star}`}
        onPointerDown={(e) => { hold.current = { x: e.clientX, y: e.clientY, view }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={drag} onPointerUp={() => { hold.current = null; }} onPointerCancel={() => { hold.current = null; }}
      />
    </div>
  );
}
