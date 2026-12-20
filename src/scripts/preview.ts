// Only commit the most recent request. Loading never blocks navigation.
export function preview(frames: HTMLElement[]) {
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  let current = frames[0];
  let request = 0;
  let running: Animation | undefined;

  return async function show(index: number, animate: boolean) {
    const revision = ++request;
    const next = frames[index];
    if (current === next) return;
    const image = next.querySelector("img")!;
    image.loading = "eager";
    if (animate) {
      await image.decode().catch(() => {});
      if (revision !== request) return;
    }

    const old = current;
    current = next;
    for (const frame of frames) {
      frame.hidden = frame !== next;
      frame.classList.remove("entering", "exiting");
    }
    if (!animate || reduced.matches || document.documentElement.dataset.motion === "off") return;
    old.hidden = false;
    old.classList.add("exiting");
    next.classList.add("entering");
    const animation = next.getAnimations()[0];
    running = animation;
    if (animation) await animation.finished.catch(() => {});
    if (current === next && running === animation) {
      running = undefined;
      if (old.classList.contains("exiting")) old.hidden = true;
      old.classList.remove("exiting");
      next.classList.remove("entering");
    }
  };
}
