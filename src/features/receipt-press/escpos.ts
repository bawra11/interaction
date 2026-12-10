const STRIP = 255;

/** Turns a picture into what a receipt printer understands: reset, the picture in strips, feed, cut. */
export function toEscPos({ width, height, data }: { width: number; height: number; data: Uint8ClampedArray }): Uint8Array {
  const wide = Math.ceil(width / 8);
  const out: number[] = [0x1b, 0x40];
  for (let top = 0; top < height; top += STRIP) {
    const tall = Math.min(STRIP, height - top);
    out.push(0x1d, 0x76, 0x30, 0, wide & 255, wide >> 8, tall & 255, tall >> 8);
    for (let y = top; y < top + tall; y++)
      for (let b = 0; b < wide; b++) {
        let byte = 0;
        for (let x = b * 8; x < Math.min(width, b * 8 + 8); x++) {
          const i = (y * width + x) * 4;
          const grey = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          if (data[i + 3] > 127 && grey < 150) byte |= 128 >> (x % 8);
        }
        out.push(byte);
      }
  }
  out.push(0x1b, 0x64, 4, 0x1d, 0x56, 0x42, 0);
  return Uint8Array.from(out);
}

export const toBase64 = (bytes: Uint8Array) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""));

/** The other way round: what a printer would put on its paper. One entry per dot, 1 is ink. Null if it isn't ours. */
export function fromEscPos(bytes: Uint8Array): { width: number; height: number; dots: Uint8Array } | null {
  let i = 2, wide = 0;
  const strips: Uint8Array[] = [];
  while (bytes[i] === 0x1d && bytes[i + 1] === 0x76) {
    const tall = bytes[i + 6] | (bytes[i + 7] << 8);
    wide = bytes[i + 4] | (bytes[i + 5] << 8);
    const strip = bytes.slice(i + 8, i + 8 + wide * tall);
    if (!strip.length || strip.length < wide * tall) return null;
    strips.push(strip);
    i += 8 + wide * tall;
  }
  if (!strips.length) return null;
  const width = wide * 8, height = strips.reduce((n, s) => n + s.length, 0) / wide, dots = new Uint8Array(width * height);
  let at = 0;
  for (const s of strips) for (const byte of s) for (let b = 7; b >= 0; b--) dots[at++] = (byte >> b) & 1;
  return { width, height, dots };
}
