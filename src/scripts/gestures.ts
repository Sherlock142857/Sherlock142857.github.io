// The browser keeps native vertical scrolling, back gestures and pinch zoom.
export function onSwipe(area: HTMLElement, step: (delta: number) => void) {
  let start: Touch | undefined;
  area.addEventListener(
    "touchstart",
    (event) => {
      start = event.touches.length === 1 ? event.touches[0] : undefined;
    },
    { passive: true },
  );
  area.addEventListener("touchcancel", () => {
    start = undefined;
  });
  area.addEventListener(
    "touchend",
    (event) => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      start = undefined;
      if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.4)) {
        if (event.cancelable) event.preventDefault();
        step(-Math.sign(dx));
      }
    },
    { passive: false },
  );
}

// Treat a trackpad gesture and its momentum as one request.
export function onWheel(root: HTMLElement, canCycle: () => boolean, step: (delta: number) => void) {
  let last = 0,
    delta = 0,
    locked = false;
  root.addEventListener(
    "wheel",
    (event) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        !canCycle()
      )
        return;
      const now = performance.now();
      if (now - last > 160 || delta * event.deltaY < 0) {
        delta = 0;
        locked = false;
      }
      last = now;
      delta += event.deltaY * (event.deltaMode === 0 ? 1 : 40);
      if (!locked && Math.abs(delta) >= 36) {
        step(Math.sign(delta));
        locked = true;
      }
    },
    { passive: true },
  );
}
