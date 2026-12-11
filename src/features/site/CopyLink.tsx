"use client";

import { useState } from "react";
import { Word } from "@/features/remix";
import { pack } from "@/lib/share";

/** Shares a link that carries `data` inside it: the phone's share sheet if there is one, otherwise the clipboard. */
export function CopyLink({ data, k, children, tone, path }: { data: unknown; k: string; children: string; tone?: string; path?: string }) {
  const [state, setState] = useState<"idle" | "copied" | { url: string }>("idle");

  const share = async () => {
    const url = `${location.origin}${path ?? location.pathname}#${await pack(data)}`;
    const touch = matchMedia("(pointer: coarse)").matches;
    try {
      if (touch && navigator.share) { await navigator.share({ url }); return; }
      await navigator.clipboard.writeText(url);
      setState("copied");
      setTimeout(() => setState("idle"), 2500);
    } catch (e) {
      if ((e as Error).name !== "AbortError") setState({ url });
    }
  };

  if (typeof state === "object") return <label style={{ fontWeight: 700 }}>Copy this: <input readOnly value={state.url} onFocus={(e) => e.target.select()} style={{ width: "16rem", maxWidth: "100%" }} /></label>;
  return <button className="ticket" data-tone={tone} onClick={share}>{state === "copied" ? <Word k="share.copied">Copied. Choose the friend carefully.</Word> : <Word k={k}>{children}</Word>}</button>;
}
