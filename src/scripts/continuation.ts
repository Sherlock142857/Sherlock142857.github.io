import { interruptsPull, markWheelTurn, modified } from "./arrival";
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
