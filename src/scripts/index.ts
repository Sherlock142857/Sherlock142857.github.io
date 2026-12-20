import { onSwipe, onWheel } from "./gestures";
import { preview } from "./preview";

export function startIndex(root: HTMLElement) {
  const all = <T extends HTMLElement>(selector: string) =>
    Array.from(root.querySelectorAll<T>(selector));
  const links = all<HTMLAnchorElement>(".entry");
  const plate = root.querySelector<HTMLAnchorElement>(".plate")!;
  const show = preview(all(".frame"));
  const captions = all<HTMLAnchorElement>(".caption");
  const modes = all<HTMLButtonElement>("[data-mode]");
  const hint = root.querySelector<HTMLElement>(".hint");
  const count = links.length;
  const desktop = matchMedia("(min-width:761px) and (hover:hover)");
  let selected = 0;
  let grid = false;

  function select(i: number, animate = true) {
    selected = (i + count) % count;
    const active = links[selected];
    links.forEach((link, n) => {
      link.toggleAttribute("data-selected", n === selected);
      captions[n].hidden = n !== selected;
    });
    plate.href = active.pathname;
    plate.setAttribute("aria-label", active.querySelector(".title")!.textContent!);
    plate.style.setProperty("--cover", active.style.getPropertyValue("--cover"));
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

  // Recover the selected link on browser Back, even without a page cache.
  const params = new URLSearchParams(location.search);
  const initial = links.findIndex(
    (link) => link.dataset.id === (history.state?.entry ?? params.get("entry")),
  );
  if (initial >= 0) selected = initial;
  root.querySelector<HTMLElement>(".views")!.hidden = false;
  root.querySelector<HTMLElement>(".controls")!.hidden = count < 2;
  setView(history.state?.view ?? params.get("view") ?? "list");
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
    link.addEventListener("pointerenter", (event) => {
      if (!grid && desktop.matches && event.pointerType === "mouse") select(i);
    });
    link.addEventListener("focus", () => {
      if (!grid && desktop.matches) select(i);
    });
  });

  const step = (delta: number) => select(selected + delta);
  root.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLElement>("[data-step]");
    if (button) step(Number(button.dataset.step));
    const anchor = event.target.closest<HTMLAnchorElement>("a");
    if (anchor) {
      const link = links.find((item) => item.href === anchor.href);
      history.replaceState({ entry: link?.dataset.id, view: root.dataset.view }, "");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (grid || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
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
  if (root.dataset.swipe === "true") onSwipe(plate, step);

  // Preserve links shared before the migration to static article URLs.
  function legacyRoute() {
    const slug = location.hash.match(/^#\/field\/([^/]+)\/?$/)?.[1];
    const target = links.find((link) => link.dataset.id === slug);
    if (target) location.replace(target.href);
  }
  legacyRoute();
  window.addEventListener("hashchange", legacyRoute);
}
