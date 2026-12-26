// WheelEvent.momentum is optional across engines. An explicit inertial event
// must never start a turn, even if the previous sample arrived a long time ago.
export type ReadingWheel = WheelEvent & { readonly momentum?: boolean };

function wheelPixels(event: WheelEvent) {
  const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? innerHeight : 1;
  return event.deltaY * unit;
}

// Some high-density viewports report smaller pixel deltas than the actual
// page movement. Check consecutive native scrolls while there is still room
// to move. Keep that measurement at the edge, where scrollY stops changing.
export function measureWheelScale() {
  let y = scrollY;
  let matches = 0;
  let measured: number | undefined;
  return (event: WheelEvent, atEnd: boolean) => {
    const moved = scrollY - y;
    y = scrollY;
    const ratio = devicePixelRatio;
    if (ratio <= 1 || event.deltaMode !== 0) return 1;
    if (!atEnd && moved > 0 && event.deltaY > 0) {
      if (Math.abs(moved - event.deltaY * ratio) < 0.05) {
        if (++matches >= 2) measured = ratio;
      } else {
        matches = 0;
        if (Math.abs(moved - event.deltaY) < 0.05) measured = 1;
      }
    }
    return measured;
  };
}

// At a boundary, distinguish a fading fling from fingers pushing again.
// This also works when the new push starts before the fling has stopped.
export class WheelIntent {
  private last = -Infinity;
  private low = Infinity;
  private first = 0;
  private previous = 0;
  private rising = 0;
  private since = 0;
  private coasting = false;

  hold(now: number, momentum = false) {
    this.last = now;
    this.low = Infinity;
    this.previous = 0;
    this.coasting = momentum;
  }

  distance(event: ReadingWheel, phase: "start" | "pull" | "arrival") {
    const now = event.timeStamp;
    if (event.momentum) {
      this.hold(now, true);
      return 0;
    }

    const gap = now - this.last;
    this.last = now;
    const delta = wheelPixels(event);
    if (phase === "pull" || this.coasting || gap >= 90) return delta;

    if (!this.previous) {
      this.first = delta;
      this.since = now;
    }
    // Confirm acceleration with two samples. A single large event may
    // just combine two frames of an otherwise decaying scroll.
    const sustained = Math.min(this.previous, delta);
    // Keep the start of a gentle push while confirming it. A new low discards
    // the preceding coast, including a run of identical rounded deltas.
    this.rising = delta <= this.low ? delta : this.rising + delta;
    this.low = Math.min(this.low, delta);
    this.previous = delta;
    if (sustained >= Math.max(this.low * 1.65, this.low + 2)) return this.rising;

    // A steady movement past the last line also counts. Tiny deltas often
    // round to the same 1–2 px near the end of a fling, so watch them longer.
    const steady = now - this.since >= (this.first < 4 ? 320 : 120);
    if (phase === "start" && steady && sustained >= this.first * 0.9) return delta;
    return 0;
  }
}
