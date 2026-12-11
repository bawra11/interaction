"use client";

import { useSyncExternalStore } from "react";
import { Word } from "@/features/remix";
import { isOn, play, setOn, subscribe } from "./sound";

export function SoundButton({ className }: { className?: string }) {
  const on = useSyncExternalStore(subscribe, isOn, () => false);
  return (
    <button data-live className={className} aria-pressed={on} onClick={() => { setOn(!on); play("ding"); }}>
      {on ? <Word k="sound.on">Sound: on</Word> : <Word k="sound.off">Sound: off</Word>}
    </button>
  );
}
