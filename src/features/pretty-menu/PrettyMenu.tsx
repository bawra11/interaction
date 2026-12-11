"use client";

import { useEffect, useMemo, useState } from "react";
import { encode } from "uqr";
import { Word } from "@/features/remix";
import { CopyLink } from "@/features/site";
import { play } from "@/features/sound";
import { pack, unpack } from "@/lib/share";
import { Menu } from "./Menu";
import { isShared, LONGEST, parseMenu, SAMPLE, type Look, type Shared } from "./parse";
import css from "./PrettyMenu.module.css";

const LOOK_NAMES: { id: Look; name: string; say: string }[] = [
  { id: "dhaba", name: "Dhaba", say: "If it doesn't shout, how will they know it's dal?" },
  { id: "fine", name: "Fine dining", say: "Same dal. Fewer words. Three times the price." },
  { id: "adda", name: "Adda", say: "Looks like it opened in 1962. Nobody will check." },
  { id: "startup", name: "Startup cafe", say: "No capital letters. Therefore artisanal." },
];

export function PrettyMenu() {
  const [menu, setMenu] = useState<Shared>({ name: "Hotel Sab Theek Hai", text: SAMPLE, look: "dhaba" });
  const [visiting, setVisiting] = useState<Shared | null>(null);
  const [url, setUrl] = useState("");
  const { sections } = useMemo(() => parseMenu(menu.text), [menu.text]);
  const dishes = sections.reduce((n, s) => n + s.items.length, 0);

  useEffect(() => {
    const read = () => { void unpack(location.hash, isShared).then(setVisiting); };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  useEffect(() => {
    let stale = false;
    const id = setTimeout(() => { void pack(menu).then((d) => { if (!stale) setUrl(`${location.origin}${location.pathname}#${d}`); }); }, 250);
    return () => { stale = true; clearTimeout(id); };
  }, [menu]);

  // Somebody scanned the code: show them the menu and nothing else.
  useEffect(() => {
    if (!visiting) return;
    document.documentElement.dataset.busy = "";
    document.documentElement.style.overflow = "hidden";
    return () => { delete document.documentElement.dataset.busy; document.documentElement.style.overflow = ""; };
  }, [visiting]);

  const set = (change: Partial<Shared>) => setMenu((m) => ({ ...m, ...change }));
  const close = () => { history.replaceState(null, "", location.pathname); setVisiting(null); };

  return (
    <div className={css.kitchen}>
      <div className={css.ugly}>
        <label><Word k="pm.name">Name of the place</Word><input maxLength={80} value={menu.name} onChange={(e) => set({ name: e.target.value })} /></label>
        <label><Word k="pm.paste">Paste your price list. I won't say anything.</Word><textarea rows={15} maxLength={LONGEST} spellCheck={false} value={menu.text} onChange={(e) => set({ text: e.target.value })} /></label>
        <p><Word k="pm.dot">Wrong dot? Write (veg) or (nonveg) after the dish.</Word></p>
      </div>

      <div className={css.pretty}>
        <div className={css.looks} role="group" aria-label="Design">
          {LOOK_NAMES.map((l) => <button key={l.id} aria-pressed={menu.look === l.id} onClick={() => { play("shutter"); set({ look: l.id }); }}><Word k={`pm.${l.id}`}>{l.name}</Word></button>)}
        </div>
        <p className={css.say}>{LOOK_NAMES.map((l) => l.id === menu.look && <Word key={l.id} k={`pm.${l.id}.say`}>{l.say}</Word>)}</p>
        <div className={css.stage}>
          <div className={css.phone} tabIndex={0} role="region" aria-label="Your new menu">
            {dishes ? <Menu {...menu} sections={sections} /> : <p className={css.empty}><Word k="pm.empty">No dishes found. Even minimalism has limits. Try "Chicken Biryani 250".</Word></p>}
          </div>
          <div className={css.take}>
            {dishes > 0 && <Code url={url} />}
            <p><Word k="pm.scan">Scan it. A real menu on a real phone, with no app and no monthly fee. The industry would rather you didn't know.</Word></p>
            <CopyLink k="pm.copy" data={menu} tone="paper">Copy the menu's link</CopyLink>
          </div>
        </div>
      </div>

      {visiting && (
        <div className={css.visit} role="dialog" aria-modal="true" aria-label={visiting.name}>
          <Menu {...visiting} sections={parseMenu(visiting.text).sections} />
          <p className={css.credit}><button onClick={close}><Word k="pm.make">Made with Ugly Menu, Pretty Menu. Make your own.</Word></button></p>
        </div>
      )}
    </div>
  );
}

function Code({ url }: { url: string }) {
  const code = useMemo(() => {
    if (!url) return null;
    try { return encode(url, { ecc: "L", border: 2 }); } catch { return "long"; }
  }, [url]);
  if (code === "long") return <p><Word k="pm.long">A QR code has limits, and your menu has met them. Use the link.</Word></p>;
  if (!code) return null;
  return (
    <svg className={css.code} viewBox={`0 0 ${code.size} ${code.size}`} role="img" aria-label="QR code for this menu" shapeRendering="crispEdges">
      <rect width="100%" height="100%" fill="#fff" />
      <path fill="#111" d={code.data.flatMap((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : ""))).join("")} />
    </svg>
  );
}
