import { live } from "./live";

/** A picture of the 3D world as it is right now, words not included. Nothing if there is no world. */
export function snapshot(): Promise<HTMLCanvasElement | null> {
  return new Promise((done) => {
    const late = setTimeout(() => { live.snap = null; done(null); }, 1000);
    live.snap = (world) => {
      clearTimeout(late);
      const el = document.createElement("canvas");
      el.width = world.width; el.height = world.height;
      el.getContext("2d")!.drawImage(world, 0, 0);
      done(el);
    };
  });
}
