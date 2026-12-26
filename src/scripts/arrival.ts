import { WheelIntent, type ReadingWheel } from "./reading-wheel";

export const modified = (event: MouseEvent | KeyboardEvent) =>
  event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.defaultPrevented;

export const interruptsPull = (event: WheelEvent) =>
  modified(event) || event.deltaY < 0 || Math.abs(event.deltaX) > Math.max(6, event.deltaY);

// A phone may need a much wider source after the turn. Reuse the footer's
// cached thumbnail while the full-width image is still being fetched.
function bridgeCover(sizes: string) {
  const picture = document.querySelector<HTMLPictureElement>(".cover picture");
  const image = picture?.querySelector("img");
  if (!picture || !image || image.complete || !image.srcset) return;
  const preview = picture.cloneNode(true) as HTMLPictureElement;
  preview.className = "thumbnail";
  preview.setAttribute("aria-hidden", "true");
  preview.querySelectorAll("source, img").forEach((node) => node.setAttribute("sizes", sizes));
  picture.after(preview);
  image.addEventListener("load", () => preview.remove(), { once: true });
}

// Carry the input method on this history entry. A regular link, a tap and a
// keyboard turn should never block the next page's first scroll.
export function markWheelTurn(wheel: boolean) {
  const entry = window.navigation?.currentEntry;
  if (!entry) return;
  const state = entry.getState() as { wheelTurn?: boolean } | undefined;
  if (Boolean(state?.wheelTurn) !== wheel)
    window.navigation.updateCurrentEntry({ state: { ...state, wheelTurn: wheel } });
}

// Ignore only the tail of the gesture that turned the page. A second push,
// a reversal or a pause immediately gives the browser control again.
function settleWheel() {
  const intent = new WheelIntent();
  const started = performance.now();
  intent.hold(started);
  const stop = () => {
    window.removeEventListener("wheel", guard, true);
    clearTimeout(timer);
  };
  const guard = (event: ReadingWheel) => {
    if (interruptsPull(event)) return stop();
    if (!event.deltaY) return;
    if (intent.distance(event, "arrival") || (!event.momentum && event.timeStamp - started > 800))
      return stop();
    if (event.cancelable) event.preventDefault();
    clearTimeout(timer);
    timer = window.setTimeout(stop, 110);
  };
  let timer = window.setTimeout(stop, 110);
  window.addEventListener("wheel", guard, { passive: false, capture: true });
}

export function setupArrival(previous: string, sizes: string, wheel: boolean) {
  // WebKit can paint before a deferred module executes. Use the navigation
  // that activated this document, even when pagereveal has already fired.
  const activation = window.navigation?.activation;
  if (
    activation?.navigationType === "push" &&
    activation.from?.url &&
    new URL(activation.from.url).pathname === previous
  ) {
    if (sizes) bridgeCover(sizes);
    // Chromium resets the types just before pagereveal. Apply the type at
    // reveal as well as to an already visible WebKit transition.
    document.activeViewTransition?.types?.add("reading");
    window.addEventListener(
      "pagereveal",
      ({ viewTransition }) => {
        if (window.navigation?.activation === activation) viewTransition?.types?.add("reading");
      },
      { once: true },
    );
    const state = activation.from.getState() as { wheelTurn?: boolean } | undefined;
    if (wheel && state?.wheelTurn) settleWheel();
  }
}
