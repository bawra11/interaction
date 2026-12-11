import { email, phone } from "@/features/contact";
import { drawCard } from "./draw";

const NAME = "baWra11-business-card.png";
type Picker = (options: object) => Promise<{ createWritable(): Promise<{ write(b: Blob): Promise<void>; close(): Promise<void> }> }>;

/** Resolves when the visitor is looking at this page again, or straight away if they never left it. */
const backHere = async () => {
  await new Promise((r) => setTimeout(r, 900)); // time for the browser to open its window, if it's going to
  if (!document.hasFocus() || document.hidden) await new Promise((r) => addEventListener("focus", r, { once: true }));
};

/** Offers the visitor the business card. Ends when the save window is closed: true if they kept the card. */
export async function saveCard(light?: CanvasImageSource | null): Promise<boolean> {
  const me = { first: "Abhijit", last: "Ghosh", nickname: "baWra11", phone: `+91${phone()}`, email: email(), web: "https://www.instagram.com/bawra11/" };
  const card = await drawCard(me, light);
  const blob = await new Promise<Blob>((yes, no) => card.toBlob((b) => (b ? yes(b) : no(new Error("no picture"))), "image/png"));

  const refused = (e: unknown) => (e as Error).name === "AbortError";
  const picker = (window as { showSaveFilePicker?: Picker }).showSaveFilePicker;
  if (picker) {
    try {
      const to = await (await picker.call(window, { suggestedName: NAME, types: [{ description: "Picture", accept: { "image/png": [".png"] } }] })).createWritable();
      await to.write(blob); await to.close();
      return true;
    } catch (e) { if (refused(e)) return false; } // anything else: the plain download below
  }
  const file = new File([blob], NAME, { type: "image/png" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return true; } catch (e) { if (refused(e)) return false; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = NAME;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
  await backHere();
  return true;
}
