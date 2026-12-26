import { measureWheelScale, WheelIntent, type ReadingWheel } from "./reading-wheel";

// A short two-finger movement, independent of the screen height.
const wheelTravel = 36;

// Loading the next document early keeps the shared title and artwork in motion
// across real page navigations. Browsers may decline this hint.
function prefetchNearEnd(link: HTMLAnchorElement) {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const hint = document.createElement("link");
  if (connection?.saveData || !hint.relList.supports?.("prefetch") || !window.IntersectionObserver)
    return;
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      hint.rel = "prefetch";
      hint.as = "document";
      hint.href = link.href;
      document.head.append(hint);
    },
    { rootMargin: "600px 0px" },
  );
  observer.observe(link);
}

const modified = (event: MouseEvent | KeyboardEvent) =>
  event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.defaultPrevented;

const interruptsPull = (event: WheelEvent) =>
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
function markWheelTurn(wheel: boolean) {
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

export function setupContinuation(link: HTMLAnchorElement) {
  prefetchNearEnd(link);

  const enabled = link.dataset.continue === "true";
  const wheel = enabled && link.dataset.wheel === "true";
  const touch = enabled && link.dataset.swipe === "true";
  const compact = matchMedia("(max-width:760px)");
  let progress = 0;
  let distance = 0;
  let samples = 0;
  let timer: number;
  let start: Touch | undefined;
  let turning = false;
  const intent = new WheelIntent();
  const wheelScale = measureWheelScale();
  const title = link.querySelector<HTMLElement>(".next-title")!;
  const atEnd = () => window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  let ended = atEnd();
  let landed = -Infinity;
  // A light stroke anywhere can finish revealing the title and turn the
  // page in one motion. Touch and keyboard continue only at the bottom.
  const inReach = () => title.getBoundingClientRect().bottom <= innerHeight + wheelTravel;
  let near = ended || (wheel && inReach());
  const canTurn = (fromWheel = false) =>
    (fromWheel ? near : ended && atEnd()) &&
    !document.hidden &&
    (window.visualViewport?.scale ?? 1) <= 1.01 &&
    !document.querySelector("dialog[open]") &&
    window.getSelection()?.isCollapsed !== false &&
    !(compact.matches && document.querySelector(".contents details[open]"));

  function reset() {
    clearTimeout(timer);
    start = undefined;
    progress = 0;
    distance = 0;
    samples = 0;
    link.removeAttribute("data-pulling");
    link.removeAttribute("data-ready");
    link.removeAttribute("data-step");
    link.style.removeProperty("--progress");
    link.style.removeProperty("--remaining");
    link.style.removeProperty("--lift");
  }

  function pull(fraction: number) {
    progress = Math.min(1, Math.max(0, fraction));
    link.toggleAttribute("data-pulling", progress > 0);
    link.toggleAttribute("data-ready", !!start && progress === 1);
    link.style.setProperty("--progress", String(progress));
  }

  // Keep a real anchor for clicks, keyboard users, the browser's Back button
  // and any browser without cross-document transitions.
  link.addEventListener("click", (event) => {
    if (modified(event)) return;
    if (event.isTrusted) markWheelTurn(false);
    clearTimeout(timer);
    turning = true;
    link.setAttribute("data-turning", "");
  });
  // WebKit can paint before a deferred module executes. Use the navigation
  // that activated this document, even when pagereveal has already fired.
  const activation = window.navigation?.activation;
  if (
    activation?.navigationType === "push" &&
    activation.from?.url &&
    new URL(activation.from.url).pathname === link.dataset.previous
  ) {
    if (link.dataset.thumbnailSizes) bridgeCover(link.dataset.thumbnailSizes);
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
  function restore() {
    turning = false;
    link.removeAttribute("data-turning");
    reset();
  }
  window.navigation?.addEventListener("navigateerror", restore);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) restore();
  });

  if (!enabled) return;
  if (touch && matchMedia("(pointer:coarse)").matches) link.dataset.input = "touch";
  else if (wheel) link.dataset.input = "wheel";

  function open(fromWheel = false) {
    if (turning || !canTurn(fromWheel)) return reset();
    markWheelTurn(fromWheel);
    link.click();
  }

  if (wheel)
    window.addEventListener(
      "wheel",
      (event: ReadingWheel) => {
        if (turning || start) return;
        const scale = wheelScale(event, ended);
        // Follow the incoming wheel stream. Scrolling with the keyboard,
        // dragging the scrollbar or resizing must not postpone a new stroke.
        if (!near) {
          intent.hold(event.timeStamp, event.momentum);
          return;
        }
        if (interruptsPull(event) || !canTurn(true)) {
          intent.hold(event.timeStamp);
          if (progress) reset();
          return;
        }
        // Two fingers rarely move perfectly vertically. Ignore small sideways
        // samples without erasing a pull that is already in progress.
        if (event.deltaY <= Math.abs(event.deltaX) || progress === 1) return;
        // Let a large first step finish the article. A compositor may
        // deliver the wheel event just after the scroll reaches the bottom.
        const landing = !ended || event.timeStamp - landed < 32;
        const largeStep = event.deltaMode !== 0 || event.deltaY * (scale ?? devicePixelRatio) >= 60;
        if (landing && !progress && largeStep) {
          intent.hold(event.timeStamp, event.momentum);
          return;
        }
        const delta = intent.distance(event, progress ? "pull" : "start");
        if (!delta) return;
        const jump = delta * (scale ?? 1) >= wheelTravel;
        if (link.dataset.input !== "wheel") link.dataset.input = "wheel";
        if (!progress) {
          // Let native scrolling move the preview until the page runs out
          // of room, then translate it by just the excess finger travel.
          const remaining = document.documentElement.scrollHeight - innerHeight - scrollY;
          link.style.setProperty("--lift", wheelTravel + "px");
          link.style.setProperty("--remaining", Math.max(0, remaining) + "px");
        }
        link.toggleAttribute("data-step", jump);
        clearTimeout(timer);
        distance += delta;
        samples++;
        // A direct jump to the bottom leaves no scroll range to measure.
        // Let a series of tiny samples continue there, but never amplify
        // one stray tick into a turn.
        const fine = ended && !scale ? Math.min(distance * devicePixelRatio, samples * 6) : 0;
        pull(Math.max(distance * (scale ?? 1), fine) / wheelTravel);
        timer =
          progress === 1
            ? window.setTimeout(() => open(true), jump ? 90 : 45)
            : window.setTimeout(reset, 300);
      },
      { passive: true },
    );

  if (touch) {
    window.addEventListener(
      "touchstart",
      (event) => {
        if (turning) return;
        reset();
        const point = event.touches[0];
        if (
          event.touches.length !== 1 ||
          !canTurn() ||
          point.clientX < 22 ||
          point.clientX > innerWidth - 22
        )
          return;
        link.dataset.input = "touch";
        start = point;
      },
      { passive: true },
    );
    window.addEventListener(
      "touchmove",
      (event) => {
        if (!start || turning) return;
        if (event.touches.length !== 1 || !canTurn()) return reset();
        const point = event.touches[0];
        const dx = Math.abs(point.clientX - start.clientX);
        const dy = start.clientY - point.clientY;
        if (dy < -6 || (dx > 12 && dy < dx * 1.35)) {
          reset();
          return;
        }
        pull((dy - 5) / Math.min(105, Math.max(70, innerHeight * 0.11)));
      },
      { passive: true },
    );
    window.addEventListener("touchcancel", reset);
    window.addEventListener(
      "touchend",
      () => {
        if (!start) return;
        start = undefined;
        if (progress === 1) open();
        else reset();
      },
      { passive: true },
    );
  }

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      intent.hold(event.timeStamp);
      reset();
    }
    if (
      turning ||
      event.repeat ||
      modified(event) ||
      event.target !== document.body ||
      !["PageDown", " "].includes(event.key) ||
      !canTurn()
    )
      return;
    event.preventDefault();
    open();
  });

  function checkEnd() {
    const end = atEnd();
    const reachable = end || (wheel && inReach());
    if (end && !ended) landed = performance.now();
    near = reachable;
    ended = end;
    document.documentElement.toggleAttribute("data-reader-end", end && scrollY > 2);
    document.documentElement.toggleAttribute("data-reader-near", wheel && near && scrollY > 2);
    if (!turning && ((!end && start) || (!near && progress))) reset();
  }
  checkEnd();
  window.addEventListener("scroll", checkEnd, { passive: true });
  window.addEventListener("resize", checkEnd);
  window.addEventListener("pointerdown", () => {
    if (progress && !turning) reset();
  });
  window.addEventListener("blur", reset);
}
