// Only commit the most recent request. Loading never blocks navigation.
export function preview(frames: HTMLElement[]) {
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  let current = frames[0];
  let request = 0;
  let layers = [current];

  function paint(order: HTMLElement[]) {
    layers = order;
    for (const frame of frames) {
      const depth = order.indexOf(frame);
      frame.hidden = depth < 0;
      frame.inert = frame !== current;
      frame.style.zIndex = depth > 0 ? String(depth) : "";
      frame.classList.toggle("entering", depth > 0);
      frame.classList.toggle("exiting", depth >= 0 && frame !== current);
    }
  }

  return async function show(index: number, animate: boolean) {
    const revision = ++request;
    const next = frames[index];
    if (current === next && animate) return;
    const image = next.querySelector("img")!;
    image.loading = "eager";
    if (animate) {
      await image.decode().catch(() => {});
      if (revision !== request) return;
    }

    current = next;
    if (!animate || reduced.matches || document.documentElement.dataset.motion === "off")
      return paint([next]);

    // Keep interrupted covers at their current reveal depth. Going back to
    // a visible cover unwinds the layers above it without a full-frame flash.
    const order = layers.includes(next) ? [...layers] : [...layers, next];
    paint(order);
    const target = order.indexOf(next);
    const pending = [];
    for (const [depth, frame] of order.entries()) {
      const animation = frame.getAnimations()[0];
      if (!animation) continue;
      if (depth < target) {
        if (animation.playState === "running") animation.pause();
        continue;
      }
      if (depth === target && animation.playbackRate < 0) animation.reverse();
      else if (depth > target && animation.playbackRate > 0) animation.reverse();
      else if (animation.playState === "paused") animation.play();
      pending.push(animation.finished);
    }
    await Promise.allSettled(pending);
    if (layers === order) paint([next]);
  };
}
