"use client";

import { useState } from "react";
import { Word } from "@/features/remix";
import { isOn, play, setOn } from "./sound";

export function SoundButton({ className }: { className?: string }) {
  const [on, set] = useState(isOn);
  return (
    <button className={className} aria-pressed={on} onClick={() => { setOn(!on); set(!on); play("ding"); }}>
      {on ? <Word k="sound.on">Sound: on</Word> : <Word k="sound.off">Sound: off</Word>}
    </button>
  );
}
