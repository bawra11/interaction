/** Fifty memes, drawn with whatever little pictures the visitor's own machine has. Ideas only: no film stills, no characters, nobody's face. */
export const MEMES: Record<string, [name: string, art: string]> = {
  fine: ["This is fine", "🔥🐶🔥"], stonks: ["Stonks", "📈"], notstonks: ["Not stonks", "📉"], moai: ["Stone face", "🗿"], clown: ["Clown to clown", "🤡"],
  skull: ["I'm dead", "💀"], goat: ["The GOAT", "🐐"], cap: ["No cap", "🧢"], tea: ["Spill the tea", "🍵"], frog: ["None of my business", "🐸☕"],
  salt: ["Salty", "🧂"], popcorn: ["Here for the comments", "🍿"], eyes: ["Side eye", "👀"], hundred: ["One hundred", "💯"], brain: ["Big brain", "🧠"],
  galaxy: ["Galaxy brain", "🧠🌌"], moon: ["To the moon", "🚀🌕"], diamond: ["Diamond hands", "💎🙌"], duck: ["Rubber duck", "🦆"], machine: ["Works on my machine", "💻✅"],
  keyboard: ["Cat at the keyboard", "🐱🎹"], bongo: ["Bongo cat", "🐱🥁"], rainbow: ["Cat in space", "🌈🐱"], grumpy: ["Grumpy", "😾"], salad: ["Cat at dinner", "😾🥗"],
  burger: ["Cat wants a burger", "🐱🍔"], wow: ["Much wow", "🐕"], spiders: ["Same same", "🕷️👉🕷️"], butterfly: ["Is this a bug?", "🦋❓"], buttons: ["Two buttons", "🔴😰🔵"],
  always: ["Always has been", "🌍🧑‍🚀"], mic: ["Mic drop", "🎤"], shrug: ["Shrug", "¯\\_(ツ)_/¯"], flip: ["Table flip", "(╯°□°)╯\n┻━┻"], lenny: ["That face", "( ͡° ͜ʖ ͡°)"],
  stare: ["Disapproval", "ಠ_ಠ"], deal: ["Deal with it", "😎"], palm: ["Facepalm", "🤦"], chef: ["Chef's kiss", "🤌"], nails: ["Unbothered", "💅"],
  pain: ["Hiding the pain", "🥲"], upside: ["Everything is great", "🙃"], cake: ["The cake is a lie", "🎂❌"], respects: ["Pay respects", "[ F ]"], invader: ["Game over", "👾"],
  dance: ["Never letting you down", "🕺"], coffee: ["But first, coffee", "☕"], unicorn: ["The next big thing", "🦄"], dumpster: ["Going well", "🗑️🔥"], melt: ["Melting", "🫠"],
};

/** Draws one as big as it goes, about a point. */
export function drawMeme(c: CanvasRenderingContext2D, id: string, x: number, y: number, room: number, font: string) {
  const lines = MEMES[id][1].split("\n"), face = (size: number) => `${size}px ${font}, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  c.save();
  c.textAlign = "center"; c.textBaseline = "middle";
  c.font = face(100);
  const size = Math.min(170, (100 * room) / Math.max(...lines.map((l) => c.measureText(l).width)), 220 / lines.length);
  c.font = face(size);
  lines.forEach((l, i) => c.fillText(l, x, y + (i - (lines.length - 1) / 2) * size * 1.15));
  c.restore();
}
