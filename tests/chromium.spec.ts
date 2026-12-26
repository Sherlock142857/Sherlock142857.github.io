import { test, expect, type CDPSession } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

function finger(session: CDPSession) {
  return (type: "touchStart" | "touchMove" | "touchEnd", x = 0, y = 0) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
}

test("WCAG checks for list, grid and article", async ({ page }) => {
  for (const [path, width] of [
    ["/", 1440],
    ["/?view=grid", 1440],
    ["/video-games/", 1440],
    ["/mathematics/", 1440],
    ["/deep-learning/", 1440],
    ["/quantitative-research/", 1440],
    ["/other-interests/", 1440],
    ["/", 390],
    ["/?view=grid", 390],
    ["/rock-music/", 390],
    ["/about-me/", 390],
    ["/other-interests/", 390],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect
      .soft(
        results.violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
        path,
      )
      .toEqual([]);
  }
});

test("touch swipe and vertical scroll on a phone", async ({ browser }) => {
  const phone = await browser.newContext({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
  });
  const page = await phone.newPage();
  const touch = finger(await phone.newCDPSession(page));
  const swipe = async (x: number, y: number, dx: number, dy: number) => {
    await touch("touchStart", x, y);
    for (let i = 1; i <= 6; i++) await touch("touchMove", x + (dx * i) / 6, y + (dy * i) / 6);
    await touch("touchEnd");
  };
  await page.goto("/");
  const activePlate = page.locator(".frame:not([hidden]):not(.exiting) .plate");
  await expect(activePlate).toHaveAttribute("href", "/about-me/");
  const second = await page.locator(".entry").nth(1).getAttribute("href");
  await swipe(300, 340, -200, 5);
  await expect(activePlate).toHaveAttribute("href", second!);
  await swipe(180, 460, 5, -190);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await expect(activePlate).toHaveAttribute("href", second!);
  await page.goto("/rock-music/");
  await page.locator(".expand").first().tap();
  await swipe(300, 320, -200, 0);
  await expect(page.getByRole("dialog")).toContainText("Wish You Were Here");
  await phone.close();
});

test("phone reading turns only on release after a new upward pull at the bottom", async ({
  browser,
}) => {
  const page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  const touch = finger(await page.context().newCDPSession(page));
  const pull = async (distance: number, x = 180) => {
    await touch("touchStart", x, 655);
    for (let i = 1; i <= 6; i++) await touch("touchMove", x, 655 - (distance * i) / 6);
  };
  await page.goto("/mathematics/");
  const next = page.locator(".next");
  await page.evaluate(async () => {
    await document.fonts.ready;
    scrollTo({
      top: document.documentElement.scrollHeight - innerHeight - 80,
      behavior: "instant",
    });
  });
  await pull(200);
  await touch("touchEnd");
  await expect(page.locator("html")).toHaveAttribute("data-reader-end", "");
  await expect(next.locator(".cue-swipe")).toBeVisible();
  await pull(130, 12);
  await touch("touchEnd");
  await expect(next).not.toHaveAttribute("data-ready", "");
  await pull(50);
  await expect(next).toHaveAttribute("data-pulling", "");
  await touch("touchEnd");
  await expect(next).not.toHaveAttribute("data-pulling", "");
  await pull(140);
  await expect(next.locator(".cue-release")).toBeVisible();
  await expect(page).toHaveURL("/mathematics/");
  await touch("touchMove", 180, 625);
  await expect(next.locator(".cue-release")).toBeHidden();
  await expect(page.locator("html")).not.toHaveAttribute("data-reader-end", "");
  // Wait for the browser's reverse fling before positioning the next pull.
  const settled = page.evaluate(
    () =>
      new Promise<void>((done) =>
        document.addEventListener("scrollend", () => done(), { once: true }),
      ),
  );
  await touch("touchEnd");
  await settled;
  await expect(page).toHaveURL("/mathematics/");
  await page.evaluate(() =>
    scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }),
  );
  await expect(page.locator("html")).toHaveAttribute("data-reader-end", "");
  await pull(140);
  await expect(next.locator(".cue-release")).toBeVisible();
  await touch("touchEnd");
  await expect(page).toHaveURL("/deep-learning/");
  await expect(page.locator("h1")).toBeInViewport();
  await page.close();
});

test("the footer thumbnail bridges a slow full-width cover without moving the text", async ({
  browser,
}) => {
  const page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  await page.goto("/other-interests/");
  const next = page.locator(".next");
  await next.scrollIntoViewIfNeeded();
  const thumbnail = await next.locator("img").evaluate(async (image: HTMLImageElement) => {
    await image.decode();
    return image.currentSrc;
  });
  const sources = await next.locator("source").getAttribute("srcset");
  let release!: () => void;
  const deferred = new Promise<void>((resolve) => (release = resolve));
  await page.route(
    (url) => url.href !== thumbnail && sources!.includes(url.pathname),
    async (route) => {
      await deferred;
      await route.continue();
    },
  );
  try {
    await next.evaluate((link: HTMLAnchorElement) => link.click());
    const preview = page.locator(".cover .thumbnail img");
    await expect(preview).toHaveJSProperty("currentSrc", thumbnail);
    const text = page.locator(".reading");
    const top = (await text.boundingBox())!.y;
    release();
    await expect(preview).toHaveCount(0);
    await expect(page.locator(".cover img")).toHaveJSProperty("complete", true);
    expect((await text.boundingBox())!.y).toBeCloseTo(top, 0);
  } finally {
    release();
    await page.close();
  }
});
