import { onSwipe, onWheel } from "./gestures";
import { preview } from "./preview";

export function startIndex(root: HTMLElement) {
  const all = <T extends HTMLElement>(selector: string) =>
    Array.from(root.querySelectorAll<T>(selector));
  const links = all<HTMLAnchorElement>(".entry");
  const entryIndex = (slug: string) => links.findIndex((link) => link.dataset.id === slug);
  const stage = root.querySelector<HTMLElement>(".stage")!;
  const show = preview(all(".frame"));
  const captions = all<HTMLAnchorElement>(".caption");
  const modes = all<HTMLButtonElement>("[data-mode]");
  const hint = root.querySelector<HTMLElement>(".hint");
  const count = links.length;
  const desktop = matchMedia("(min-width:761px) and (hover:hover) and (pointer:fine)");
  let selected = 0;
  let grid = false;

  function select(i: number, animate = true) {
    selected = (i + count) % count;
    links.forEach((link, n) => {
      link.toggleAttribute("data-selected", n === selected);
      captions[n].hidden = n !== selected;
    });
    if (!grid) void show(selected, animate);
  }

  const canCycle = () =>
    !grid && desktop.matches && document.documentElement.scrollHeight <= innerHeight + 1;
  function updateHint() {
    if (!hint) return;
    hint.style.visibility = canCycle() ? "visible" : "hidden";
  }
  function setView(mode: string) {
    grid = mode === "grid";
    root.dataset.view = grid ? "grid" : "list";
    modes.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.mode === root.dataset.view)),
    );
    select(selected, false);
    updateHint();
  }

  // Only a real history traversal should inherit the last selection. A
  // refreshed tab (including mobile session restore) opens on the profile.
  const navigation = performance.getEntriesByType("navigation")[0] as
    PerformanceNavigationTiming | undefined;
  const restored = navigation?.type === "back_forward" ? history.state : null;
  const url = new URL(location.href);
  const requested = url.searchParams.get("entry") ?? restored?.entry;
  const initial = requested ? entryIndex(requested) : -1;
  if (initial >= 0) selected = initial;
  if (url.searchParams.has("entry")) {
    url.searchParams.delete("entry");
    history.replaceState({ entry: links[selected].dataset.id }, "", url);
  }
  root.querySelector<HTMLElement>(".views")!.hidden = false;
  root.querySelector<HTMLElement>(".controls")!.hidden = count < 2;
  setView(url.searchParams.get("view") ?? restored?.view ?? "list");
  window.addEventListener("resize", updateHint);
  void document.fonts.ready.then(updateHint);

  modes.forEach((button) =>
    button.addEventListener("click", () => {
      const mode = button.dataset.mode!;
      if (root.dataset.view === mode) return;
      const motion =
        document.documentElement.dataset.motion === "on" &&
        !matchMedia("(prefers-reduced-motion:reduce)").matches;
      if (motion && document.startViewTransition) {
        const transition = document.startViewTransition(() => setView(mode));
        // A second tap or a navigation can cancel a snapshot at any time.
        void transition.ready.catch(() => {});
      } else setView(mode);
    }),
  );
  links.forEach((link, i) => {
    // Keep the link easy to click. Only movement over its words previews it.
    link.querySelectorAll<HTMLElement>(".word").forEach((word) => {
      word.addEventListener("pointermove", (event) => {
        if (grid || !desktop.matches || event.pointerType !== "mouse" || event.buttons) return;
        if (i !== selected) select(i);
      });
    });
    link.addEventListener("focus", () => {
      if (!grid && desktop.matches && link.matches(":focus-visible")) select(i);
    });
  });

  const step = (delta: number) => select(selected + delta);
  root.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLElement>("[data-step]");
    if (button) step(Number(button.dataset.step));
    const anchor = event.target.closest<HTMLAnchorElement>("a");
    if (anchor) {
      // Tapping an article on a phone should not replace the preview the reader left.
      const entry = (desktop.matches ? anchor.dataset.id : undefined) ?? links[selected].dataset.id;
      history.replaceState({ entry, view: root.dataset.view }, "");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (grid || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (document.activeElement !== document.body && !root.contains(document.activeElement)) return;
    const vertical = event.key === "ArrowUp" || event.key === "ArrowDown";
    if ((vertical && canCycle()) || event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const moveFocus = links.includes(document.activeElement as HTMLAnchorElement);
      step(event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1);
      if (moveFocus) links[selected].focus();
    } else if (event.key === "Enter" && document.activeElement === document.body) {
      links[selected].click();
    }
  });

  if (root.dataset.wheel === "true") onWheel(root, canCycle, step);
  if (root.dataset.swipe === "true") onSwipe(stage, step);

  // Preserve links shared before the migration to static article URLs.
  function legacyRoute() {
    const slug = location.hash.match(/^#\/field\/([^/]+)\/?$/)?.[1];
    if (!slug) return;
    const target = links[entryIndex(slug)];
    if (target) location.replace(new URL(`../${slug}/`, target.href));
  }
  legacyRoute();
  window.addEventListener("hashchange", legacyRoute);
}
