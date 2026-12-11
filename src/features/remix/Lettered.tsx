import { pieces } from "./brand";

/** Text, with every baWra in it lettered the way baWra writes it. */
export const lettered = (text: string) => (text.includes("baWra") ? pieces(text).map((p, i) => (p.loud || p.number ? <b key={i} className={p.loud ? "loud" : "number"}>{p.text}</b> : p.text)) : text);
