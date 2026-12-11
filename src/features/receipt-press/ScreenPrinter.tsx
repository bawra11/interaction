"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Word } from "@/features/remix";
import { play } from "@/features/sound";
import { SCREEN } from "./address";
import { fromEscPos } from "./escpos";
import css from "./ReceiptPress.module.css";

export type Job = { id: number; bytes: Uint8Array };

/** A thermal printer that lives on the screen: it reads the same bytes a real one would, one line at a time. */
export function ScreenPrinter({ job, onTear, children }: { job: Job | null; onTear: () => void; children: React.ReactNode }) {
  const paper = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(0);
  const page = useMemo(() => job && fromEscPos(job.bytes), [job]);
  const printing = !!job && done !== job.id;

  useEffect(() => {
    const c = paper.current;
    if (!c || !page) return;
    c.width = page.width;
    c.height = page.height;
    const ctx = c.getContext("2d")!, picture = ctx.createImageData(page.width, page.height);
    page.dots.forEach((ink, i) => picture.data.set(ink ? [26, 24, 34, 255] : [255, 255, 255, 255], i * 4));
    ctx.putImageData(picture, 0, 0);
    play("shutter");
  }, [page]);

  return (
    <>
      <div className={css.printer}>
        <p className={css.display} role="status">
          <span>IP {SCREEN} : 9100</span>
          <span>{!job ? <Word k="rp.s.ready">Ready. Try me.</Word> : printing ? <Word k="rp.s.busy" values={{ n: job.bytes.length.toLocaleString("en-IN") }}>{"Printing {n} bytes"}</Word> : <Word k="rp.s.done">Done. A collector's item.</Word>}</span>
        </p>
        <i className={css.light} data-busy={printing || undefined} aria-hidden />
        {job && !printing && <button className={css.tear} onClick={() => { play("pop"); onTear(); }}><Word k="rp.tear">Tear it off</Word></button>}
        <span className={css.slot} aria-hidden />
      </div>
      {job
        ? <div className={css.feed}><canvas key={job.id} ref={paper} className={css.paper} style={{ animationDuration: `${Math.min(6, Math.max(1.5, (page?.height ?? 0) / 260))}s` }} role="img" aria-label="The printed receipt" onAnimationEnd={() => { setDone(job.id); play("ding"); }} /></div>
        : <figure className={css.preview}><figcaption><Word k="rp.preview">Not printed yet. This is what you'll get.</Word></figcaption></figure>}
      <div hidden={!!job} className={css.draft}>{children}</div>
    </>
  );
}
