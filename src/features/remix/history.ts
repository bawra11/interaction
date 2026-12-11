/** Changes closer together than this, in milliseconds, are undone together: typing, or dragging a colour about. */
const BURST = 700, MOST = 100;

export class History<T> {
  past: T[] = [];
  future: T[] = [];
  private last = -Infinity;

  /** Something is about to replace `was`. */
  did(was: T, time: number) {
    if (time - this.last > BURST) this.past = [...this.past, was].slice(-MOST);
    this.last = time;
    this.future = [];
  }
  /** Back to how it was, from how it is `now`. */
  undo(now: T): T | undefined { return this.step(this.past, this.future, now); }
  redo(now: T): T | undefined { return this.step(this.future, this.past, now); }
  private step(from: T[], to: T[], now: T) {
    if (!from.length) return undefined;
    to.push(now);
    this.last = -Infinity;
    return from.pop();
  }
}
