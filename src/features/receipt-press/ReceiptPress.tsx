"use client";

import { useEffect, useRef, useState } from "react";
import { Word } from "@/features/remix";
import { play } from "@/features/sound";
import { SCREEN, whereTo } from "./address";
import { device } from "./bridge";
import { drawReceipt, PAD, pen } from "./draw";
import { toBase64, toEscPos } from "./escpos";
import { SAMPLE, type Receipt } from "./receipt";
import { ScreenPrinter, type Job } from "./ScreenPrinter";
import css from "./ReceiptPress.module.css";

const APK = "/receipt-press.apk";

export function ReceiptPress() {
  const [r, setR] = useState<Receipt>(SAMPLE);
  const [where, setWhere] = useState<ReturnType<typeof device> | null>(null);
  const [told, setTold] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [address, setAddress] = useState(SCREEN);
  const [job, setJob] = useState<Job | null>(null);
  const [real, setReal] = useState(false);
  const paper = useRef<HTMLCanvasElement>(null);

  const set = (change: Partial<Receipt>) => { setJob(null); setR((x) => ({ ...x, ...change })); };
  const flip = (part: keyof Receipt["show"]) => set({ show: { ...r.show, [part]: !r.show[part] } });
  const setItem = (n: number, change: Partial<Receipt["items"][number]>) => set({ items: r.items.map((i, k) => (k === n ? { ...i, ...change } : i)) });

  useEffect(() => {
    let stale = false;
    const style = getComputedStyle(document.body);
    const text = style.fontFamily, display = `${getComputedStyle(document.documentElement).getPropertyValue("--font-display")}, ${text}`;
    const letters = [r.title, r.tagline, r.footer, ...r.items.flatMap((i) => [i.name, i.price]), "₹0Total"].join("");
    const draw = () => { if (!stale && paper.current) drawReceipt(r, paper.current, { display, text }); };
    draw();
    // The Bengali letters arrive only when asked for, so ask, then draw again.
    void Promise.all([document.fonts.load(`700 22px ${text}`, letters), document.fonts.load(`400 36px ${display}`, letters)]).then(draw, () => {});
    return () => { stale = true; };
  }, [r]);

  useEffect(() => {
    setWhere(device());
    try { setAddress(localStorage.getItem("printer") ?? SCREEN); } catch { /* private window: type it again next time */ }
    window.receiptPrinted = (ok, message) => { setBusy(false); setTold(message); if (ok) play("ding"); };
    window.receiptFound = (list) => {
      setBusy(false);
      const found = list.split(",").filter(Boolean);
      if (found[0]) setAddress(found[0]);
      setTold(found.length ? `Found ${found.length === 1 ? "it" : `${found.length} of them`}: ${found.join(", ")}` : "No printer found. Is it on, and on this Wi-Fi? Printers lie, so check twice.");
    };
    return () => { delete window.receiptPrinted; delete window.receiptFound; };
  }, []);

  const save = () => {
    play("shutter");
    paper.current!.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "receipt.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  };

  const print = () => {
    const to = whereTo(address), c = paper.current!;
    if (to === "nowhere") return setTold(`That isn't a printer's address. Mine is on its display: ${SCREEN}.`);
    if (to === "real" && !window.ReceiptPrinter) {
      setReal(true);
      return setTold(`Nothing answers at ${address}, because browsers can't talk to real printers. If yours could, I'd call it an insecure browser.`);
    }
    try { localStorage.setItem("printer", address); } catch { /* same as above */ }
    const bytes = toEscPos(c.getContext("2d")!.getImageData(0, 0, c.width, c.height));
    if (to === "screen") { setTold(null); setJob({ id: Date.now(), bytes }); return; }
    setBusy(true);
    setTold("Talking to the printer...");
    window.ReceiptPrinter!.print(toBase64(bytes), address);
  };

  const find = () => { setBusy(true); setTold("Knocking on every door on your Wi-Fi..."); window.ReceiptPrinter!.find(); };
  const inApp = where === "app";

  return (
    <div className={css.press}>
      <div className={css.form}>
        <label className={css.field}><Word k="rp.title">Title</Word><input maxLength={300} value={r.title} onChange={(e) => set({ title: e.target.value })} /></label>
        <label className={css.field}><Word k="rp.tagline">Small line under it</Word><input maxLength={300} value={r.tagline} onChange={(e) => set({ tagline: e.target.value })} /></label>

        <section>
          <Switch on={r.show.items} flip={() => flip("items")} k="rp.items">Items</Switch>
          {r.show.items && (
            <>
              <ol className={css.items}>
                {r.items.map((i, n) => (
                  <li key={n}>
                    <input aria-label={`Item ${n + 1}`} maxLength={120} value={i.name} onChange={(e) => setItem(n, { name: e.target.value })} />
                    <input aria-label={`Price of item ${n + 1}`} maxLength={14} value={i.price} onChange={(e) => setItem(n, { price: e.target.value })} />
                    <button aria-label={`Remove item ${n + 1}`} onClick={() => set({ items: r.items.filter((_, k) => k !== n) })}>×</button>
                  </li>
                ))}
              </ol>
              <button className={css.add} disabled={r.items.length >= 20} onClick={() => set({ items: [...r.items, { name: "", price: "" }] })}><Word k="rp.add">Add an item</Word></button>
            </>
          )}
        </section>

        <section><Switch on={r.show.total} flip={() => flip("total")} k="rp.total">A total, with my opinion</Switch></section>

        <section>
          <Switch on={r.show.drawing} flip={() => flip("drawing")} k="rp.drawing">A drawing</Switch>
          {r.show.drawing && <Pad strokes={r.drawing} onChange={(drawing) => set({ drawing })} />}
        </section>

        <section>
          <Switch on={r.show.qr} flip={() => flip("qr")} k="rp.qr">A QR code</Switch>
          {r.show.qr && <input className={css.wide} aria-label="Where the QR code goes" maxLength={300} value={r.qr} onChange={(e) => set({ qr: e.target.value })} />}
        </section>

        <label className={css.field}><Word k="rp.footer">Last words</Word><input maxLength={300} value={r.footer} onChange={(e) => set({ footer: e.target.value })} /></label>

        <div className={css.pair}>
          <label className={css.field}><Word k="rp.size">Text size</Word><select value={r.size} onChange={(e) => set({ size: +e.target.value })}><option value={0.85}>Small</option><option value={1}>Normal</option><option value={1.3}>Shouting</option></select></label>
          <label className={css.field}><Word k="rp.paper">Paper</Word><select value={r.paper} onChange={(e) => set({ paper: +e.target.value as Receipt["paper"] })}><option value={384}>58 mm, narrow</option><option value={576}>80 mm, wide</option></select></label>
        </div>
      </div>

      <div className={css.machine}>
        <div className={css.actions}>
          <label className={css.field}><Word k="rp.address">Printer's address</Word><input inputMode="decimal" value={address} onChange={(e) => setAddress(e.target.value.trim())} /></label>
          <button className="ticket" data-tone="red" disabled={busy} onClick={print}><Word k="rp.print">Print</Word></button>
          {inApp
            ? <button className="ticket" data-tone="paper" disabled={busy} onClick={find}><Word k="rp.find">Find a real printer</Word></button>
            : <button className="ticket" data-tone="ink" onClick={save}><Word k="rp.save">Save picture</Word></button>}
        </div>
        {!inApp && (
          <details className={css.real} open={real} onToggle={(e) => setReal(e.currentTarget.open)}>
            <summary><Word k="rp.real">Got a real thermal printer? Test it.</Word></summary>
            {where === "iphone"
              ? <p><Word k="rp.apple">Apple charges me 99 dollars a year to give you something free. I admire it, but no. Borrow an Android.</Word></p>
              : <>
                  <p><Word k="rp.why">Browsers aren't allowed to talk to one. My Android app is. Same Wi-Fi, one tap.</Word></p>
                  <a className="ticket" data-tone="ink" href={APK} download><Word k="rp.apk">Download the Android app</Word></a>
                </>}
          </details>
        )}
        <div className={css.told} role="status">
          {told && <p>{told}</p>}
          {told && address !== SCREEN && <button className={css.add} onClick={() => { setAddress(SCREEN); setTold(null); }}><Word k="rp.use">Use the printer on the screen</Word></button>}
        </div>
        <ScreenPrinter job={job} onTear={() => setJob(null)}>
          <canvas ref={paper} className={css.paper} role="img" aria-label={`Receipt: ${r.title}`} style={{ width: r.paper === 384 ? "20rem" : "27rem" }} />
        </ScreenPrinter>
      </div>
    </div>
  );
}

function Switch({ on, flip, k, children }: { on: boolean; flip: () => void; k: string; children: string }) {
  return <button className={css.switch} role="switch" aria-checked={on} onClick={flip}><i aria-hidden /><Word k={k}>{children}</Word></button>;
}

function Pad({ strokes, onChange }: { strokes: number[][]; onChange: (s: number[][]) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  useEffect(() => {
    const ctx = canvas.current!.getContext("2d")!;
    ctx.clearRect(0, 0, PAD.width, PAD.height);
    pen(ctx, strokes, 0, 0, 1);
  }, [strokes]);

  const at = (e: React.PointerEvent) => {
    const box = canvas.current!.getBoundingClientRect();
    return [Math.round(((e.clientX - box.left) / box.width) * PAD.width), Math.round(((e.clientY - box.top) / box.height) * PAD.height)];
  };
  return (
    <>
      <canvas
        ref={canvas} className={css.pad} width={PAD.width} height={PAD.height} role="img" aria-label="Drawing pad"
        onPointerDown={(e) => { drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId); onChange([...strokes, at(e)]); }}
        onPointerMove={(e) => { if (drawing.current) onChange([...strokes.slice(0, -1), [...strokes[strokes.length - 1], ...at(e)]]); }}
        onPointerUp={() => { drawing.current = false; }} onPointerCancel={() => { drawing.current = false; }}
      />
      <button className={css.add} disabled={!strokes.length} onClick={() => onChange([])}><Word k="rp.clear">Wipe it. The gallery declined.</Word></button>
    </>
  );
}
