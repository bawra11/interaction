"use client";

import { onEditing } from "@/features/remix";

/** Eight tiny sounds, made on the spot so there is nothing to download. Silent until switched on. */
let on = false;
let audio: AudioContext | null = null;

const listeners = new Set<() => void>();
export const isOn = () => on;
export const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export function setOn(next: boolean) {
  on = next;
  listeners.forEach((l) => l());
  if (on) { audio ??= new AudioContext(); void audio.resume(); }
}

function tone(type: OscillatorType, freqs: number[], seconds: number, volume = 0.18, delay = 0) {
  const c = audio!, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(freqs[0], t);
  freqs.slice(1).forEach((f, i) => o.frequency.exponentialRampToValueAtTime(f, t + (seconds * (i + 1)) / (freqs.length - 1)));
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + seconds);
}
function noise(seconds: number, pitch: number, volume = 0.3, delay = 0) {
  const c = audio!, t = c.currentTime + delay, buffer = c.createBuffer(1, Math.ceil(c.sampleRate * seconds), c.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = buffer; f.type = "lowpass"; f.frequency.value = pitch; g.gain.value = volume;
  s.connect(f).connect(g).connect(c.destination);
  s.start(t);
}

const SOUNDS = {
  bump: () => { tone("sine", [140, 70, 210], 0.32, 0.25); noise(0.1, 500); },
  crash: () => { noise(0.7, 2600, 0.4); tone("square", [160, 40], 0.4, 0.1); for (let i = 0; i < 5; i++) tone("triangle", [1800 + i * 330, 900], 0.12, 0.05, 0.1 + i * 0.07); },
  bell: () => [0, 0.16].forEach((d) => { tone("sine", [2350, 2340], 0.7, 0.14, d); tone("sine", [3130, 3110], 0.5, 0.07, d); }),
  shutter: () => { noise(0.04, 5200, 0.35); noise(0.06, 3000, 0.3, 0.09); },
  pop: () => tone("sine", [280, 720], 0.09, 0.2),
  ding: () => { tone("sine", [880, 880], 0.3, 0.14); tone("sine", [1320, 1320], 0.5, 0.12, 0.09); },
  hiss: () => { noise(0.5, 7000, 0.22); tone("sawtooth", [240, 150], 0.4, 0.03); },
  meow: () => { tone("sawtooth", [520, 880, 560], 0.45, 0.05); tone("triangle", [530, 890, 570], 0.45, 0.1); },
};
export type Sound = keyof typeof SOUNDS;

export function play(name: Sound) {
  if (on && audio) SOUNDS[name]();
}

// Whoever is editing the site gets to hear it.
onEditing(() => { setOn(true); play("ding"); });
