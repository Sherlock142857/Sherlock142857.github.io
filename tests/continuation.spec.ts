import { expect, test, type Page } from "@playwright/test";

async function positionNearEnd(page: Page, remaining = 0) {
  await page.evaluate(async (distance) => {
    await document.fonts.ready;
    scrollTo({
      top: document.documentElement.scrollHeight - innerHeight - distance,
      behavior: "instant",
    });
    // WebKit commits programmatic scrolls to the input layer at paint.
    await new Promise<void>((done) => requestAnimationFrame(() => done()));
  }, remaining);
}

async function reachEnd(page: Page) {
  await positionNearEnd(page);
  await expect(page.locator("html")).toHaveAttribute("data-reader-end", "");
}

async function scrollPastEnd(page: Page) {
  await positionNearEnd(page);
  await expect(page.locator('a[rel="next"]')).toHaveCount(0);
  await page.mouse.move(720, 540);
  for (const delta of [6, 12, 18, 40, 160]) await page.mouse.wheel(0, delta);
  for (const key of ["PageDown", "Space", "ArrowDown", "End"]) await page.keyboard.press(key);
  // Let a pending page turn settle before verifying the opt-in boundary.
  await page.waitForTimeout(350);
}

test("reading past the end of the résumé never opens Personal", async ({ page }) => {
  await page.goto("/");
  await scrollPastEnd(page);
  await expect(page).toHaveURL("/");
  const explore = page.getByRole("link", { name: "Explore my interests" });
  await expect(explore).toBeInViewport();
  await explore.click();
  await expect(page).toHaveURL("/explore/");
  await expect(page.locator(".index")).toHaveAttribute("data-view", "grid");
  await expect(page.locator(".entry")).toHaveCount(6);
});

test("reading past the last article never opens the résumé", async ({ page }) => {
  await page.goto("/other-interests/");
  await scrollPastEnd(page);
  await expect(page).toHaveURL("/other-interests/");
  const back = page.locator("main footer a[href^='/explore/']").last();
  await expect(back).toBeInViewport();
  await back.click();
  await expect(page.locator(".index")).toHaveAttribute("data-view", "grid");
});

test("light trackpad strokes work over text, whitespace and artwork before the hard edge", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const [x, y, remaining] of [
    [715, 180, 210],
    [870, 460, 145],
    [1100, 620, 115],
    [4, 360, 12],
  ]) {
    await page.goto("/mathematics/");
    await positionNearEnd(page, remaining);
    await page.mouse.move(x, y);
    await expect(page.locator(".next-title")).toBeInViewport();
    await expect(page.locator(".dial")).toBeInViewport({ ratio: 1 });
    await expect(page.locator("html")).not.toHaveAttribute("data-reader-end", "");
    for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 6);
    await expect(page).toHaveURL("/deep-learning/");
    await expect(page.locator("h1")).toHaveText("Deep Learning");
    expect(await page.evaluate(() => scrollY)).toBe(0);
  }
});

test("scrolling while the next title is still offscreen stays native", async ({ page }) => {
  await page.goto("/mathematics/");
  await positionNearEnd(page, 420);
  const before = await page.evaluate(() => scrollY);
  for (const delta of [8, 10, 12, 12, 10, 8]) await page.mouse.wheel(0, delta);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 50);
  await expect(page.locator(".next")).not.toHaveAttribute("data-pulling", "");
  await expect(page).toHaveURL("/mathematics/");
});

test.describe("high-density trackpads", () => {
  test.use({ deviceScaleFactor: 2 });

  test("the ring tracks actual page movement and a light stroke also works at a direct jump", async ({
    page,
  }) => {
    await page.goto("/mathematics/");
    await positionNearEnd(page, 150);
    // Read the ring on the fifth wheel event. Polling from the test runner
    // in the middle of the stroke can outlast the 300 ms release timer.
    const midpoint = page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const next = document.querySelector<HTMLElement>(".next")!;
          let samples = 0;
          function sample() {
            if (++samples !== 5) return;
            window.removeEventListener("wheel", sample);
            resolve(Number(next.style.getPropertyValue("--progress")));
          }
          window.addEventListener("wheel", sample, { passive: true });
        }),
    );
    for (const delta of [4, 4, 4, 4, 4, 8, 8]) {
      // Give native scrolling a paint between samples, including at high DPI.
      await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => done())));
      await page.mouse.wheel(0, delta);
    }
    expect(await midpoint).toBeCloseTo(20 / 36, 1);
    await expect(page).toHaveURL("/deep-learning/");

    await page.goto("/mathematics/");
    await reachEnd(page);
    for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 6);
    await expect(page).toHaveURL("/deep-learning/");
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });
});

test("a renewed push during a fading fling counts without a pause or a perfectly straight line", async ({
  page,
}) => {
  await page.goto("/mathematics/");
  await reachEnd(page);
  const state = await page.evaluate(() => {
    const next = document.querySelector(".next")!;
    let t = performance.now();
    const send = (deltaY: number, deltaX = 0) => {
      const event = new WheelEvent("wheel", { deltaX, deltaY });
      // Replay a high-rate trackpad independently of the test runner's speed.
      Object.defineProperty(event, "timeStamp", { value: (t += 12) });
      window.dispatchEvent(event);
      return next.hasAttribute("data-pulling");
    };
    send(-1);
    // A pair of coalesced frames should not look like a new impulse.
    const coast = [82, 80, 78, 142, 68, 61, 116, 54, 46, 37, 26, 14, 7, 4, 2, 1];
    const drifting = coast.map((dy) => send(dy));
    const renewed = [
      send(2),
      send(3),
      send(4),
      send(0, 2),
      send(5),
      send(6),
      send(7),
      send(6),
      send(4),
    ];
    return { drifting, renewed };
  });
  expect(state.drifting).not.toContain(true);
  expect(state.renewed.slice(2)).not.toContain(false);
  await expect(page).toHaveURL("/deep-learning/");
});

test("explicit inertial events cannot start a turn and the next light stroke works immediately", async ({
  page,
}) => {
  await page.goto("/mathematics/");
  await reachEnd(page);
  await page.waitForTimeout(130);
  const pulled = await page.evaluate(() => {
    const next = document.querySelector(".next")!;
    const send = (deltaY: number, momentum: boolean) => {
      const event = new WheelEvent("wheel", { deltaY });
      Object.defineProperty(event, "momentum", { value: momentum });
      window.dispatchEvent(event);
      return next.hasAttribute("data-pulling");
    };
    const coast = [87, 68, 34, 11, 4].map((dy) => send(dy, true));
    for (const delta of [3, 5, 6, 7, 6, 5, 4, 2]) send(delta, false);
    return coast;
  });
  expect(pulled).not.toContain(true);
  await expect(page).toHaveURL("/deep-learning/");
});

test("a fresh scroll turns one page and Back restores the end of the article", async ({ page }) => {
  await page.goto("/mathematics/");
  const next = page.locator('a[rel="next"]');
  await expect(next).toHaveAccessibleName(/up next deep learning/i);
  await positionNearEnd(page, 80);
  await page.mouse.move(720, 420);
  await page.mouse.wheel(0, 160);
  await expect(page.locator("html")).toHaveAttribute("data-reader-end", "");
  // Allow a possible delayed turn to fire and separate the next gesture.
  await page.waitForTimeout(220);
  await expect(page).toHaveURL("/mathematics/");
  await expect(next).not.toHaveAttribute("data-pulling", "");
  await page.mouse.wheel(0, 14);
  await expect(next).toHaveAttribute("data-pulling", "");
  await page.mouse.wheel(0, 24);
  await expect(page).toHaveURL("/deep-learning/");
  await expect(page.locator("h1")).toHaveText("Deep Learning");
  await expect(page.locator("h1")).toBeInViewport();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(page).toHaveURL("/mathematics/");
  await expect(page.locator("html")).toHaveAttribute("data-reader-end", "");
  await expect(next).not.toHaveAttribute("data-pulling", "");
  await expect(next).not.toHaveAttribute("data-turning", "");
});

test("only the tail of a scroll turn is suppressed on the incoming page", async ({ page }) => {
  await page.addInitScript(() => {
    if (!["/deep-learning/", "/other-interests/"].includes(location.pathname)) return;
    // Send the end of one stroke and the start of the next as soon as the
    // page can receive them, before Playwright waits for a complete load.
    document.addEventListener("DOMContentLoaded", () => {
      const send = (momentum: boolean) => {
        const event = new WheelEvent("wheel", { deltaY: 8, cancelable: true });
        Object.defineProperty(event, "momentum", { value: momentum });
        window.dispatchEvent(event);
        return event.defaultPrevented;
      };
      document.documentElement.dataset.blocked = [send(true), send(false)].join(",");
    });
  });
  // The final article has no next link of its own but still receives incoming turns.
  for (const [from, to] of [
    ["/mathematics/", "/deep-learning/"],
    ["/rock-music/", "/other-interests/"],
  ]) {
    await page.goto(from);
    await reachEnd(page);
    for (const delta of [6, 8, 10, 8, 6]) await page.mouse.wheel(0, delta);
    await expect(page).toHaveURL(to);
    await expect(page.locator("html")).toHaveAttribute("data-blocked", "true,false");
    await page.goBack();
    await page.locator('a[rel="next"]').click();
    await expect(page).toHaveURL(to);
    await expect(page.locator("html")).toHaveAttribute("data-blocked", "false,false");
  }
});

test("momentum, zoom, horizontal gestures, reversal and text selection cannot turn the page", async ({
  page,
}) => {
  await page.goto("/deep-learning/");
  await reachEnd(page);
  await page.waitForTimeout(190);
  const pulls = await page.evaluate(() => {
    const next = document.querySelector(".next")!;
    const wheel = (deltaY: number, options: WheelEventInit = {}) => {
      window.dispatchEvent(new WheelEvent("wheel", { deltaY, ...options }));
      return next.hasAttribute("data-pulling");
    };
    const results = [wheel(110), wheel(-10), wheel(45), wheel(18), wheel(6)];
    results.push(wheel(150, { ctrlKey: true }), wheel(110, { deltaX: 180 }));
    getSelection()!.selectAllChildren(document.querySelector(".part p")!);
    results.push(wheel(170));
    return results;
  });
  expect(pulls).toEqual([true, false, false, false, false, false, false, false]);
  await page.keyboard.press("PageDown");
  await page.waitForTimeout(200);
  await expect(page).toHaveURL("/deep-learning/");
  await page.evaluate(() => getSelection()?.removeAllRanges());
  await page.mouse.wheel(0, 16);
  await expect(page.locator(".next")).toHaveAttribute("data-pulling", "");
  await page.keyboard.press("Escape");
  await expect(page.locator(".next")).not.toHaveAttribute("data-pulling", "");
});

test("reading by keyboard follows the article order with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [source, key, destination] of [
    ["/rock-music/", "PageDown", "/other-interests/"],
    ["/quantitative-research/", "Space", "/video-games/"],
  ]) {
    await page.goto(source);
    await reachEnd(page);
    await page.keyboard.press(key);
    await expect(page).toHaveURL(destination);
    await expect(page.locator("h1")).toBeInViewport();
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  }
});

test("open mobile contents and an open image viewer take priority over continuation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/rock-music/");
  const contents = page.locator(".contents details");
  await contents.evaluate((el: HTMLDetailsElement) => (el.open = true));
  await reachEnd(page);
  await page.waitForTimeout(190);
  await page.mouse.wheel(0, 130);
  await page.waitForTimeout(190);
  await expect(page).toHaveURL("/rock-music/");
  await contents.evaluate((el: HTMLDetailsElement) => (el.open = false));
  await page
    .locator(".expand")
    .last()
    .evaluate((el: HTMLButtonElement) => el.click());
  await expect(page.getByRole("dialog")).toBeVisible();
  await reachEnd(page);
  await page.waitForTimeout(190);
  await page.mouse.wheel(0, 130);
  await page.waitForTimeout(190);
  await expect(page).toHaveURL("/rock-music/");
  await expect(page.getByRole("dialog")).toBeVisible();
});
