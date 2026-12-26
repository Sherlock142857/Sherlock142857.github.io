import { test, expect, type CDPSession } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

function finger(session: CDPSession) {
  return (type: "touchStart" | "touchMove" | "touchEnd", x = 0, y = 0) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
}

test("WCAG checks for résumé, list, grid and articles", async ({ page }) => {
  for (const [path, width] of [
    ["/", 1440],
    ["/explore/", 1440],
    ["/explore/?view=list", 1440],
    ["/video-games/", 1440],
    ["/mathematics/", 1440],
    ["/deep-learning/", 1440],
    ["/quantitative-research/", 1440],
    ["/other-interests/", 1440],
    ["/", 390],
    ["/explore/", 390],
    ["/explore/?view=list", 390],
    ["/rock-music/", 390],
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
  await page.evaluate(() =>
    scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }),
  );
  const explore = page.locator('main a[href="/explore/"]').last();
  await expect(explore).toBeInViewport();
  await swipe(190, 580, 0, -160);
  await page.waitForTimeout(350);
  await expect(page).toHaveURL("/");
  await expect(explore).toBeInViewport();
  await explore.tap();
  await expect(page).toHaveURL("/explore/");
  await page.goto("/explore/?view=list");
  const activePlate = page.locator(".frame:not([hidden]):not(.exiting) .plate");
  await expect(activePlate).toHaveAttribute("href", "/mathematics/");
  await expect(activePlate).toBeVisible();
  const second = await page.locator(".entry").nth(1).getAttribute("href");
  const { y, height } = (await activePlate.boundingBox())!;
  await swipe(300, y + height / 2, -200, 5);
  await expect(activePlate).toHaveAttribute("href", second!);
  await swipe(180, y + height * 0.8, 5, -190);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await expect(activePlate).toHaveAttribute("href", second!);
  await page.goto("/rock-music/");
  await page.locator(".expand").first().tap();
  await swipe(300, 320, -200, 0);
  await expect(page.getByRole("dialog")).toContainText("Wish You Were Here");
  await page.goto("/other-interests/");
  await page.evaluate(() =>
    scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }),
  );
  await swipe(190, 580, 0, -160);
  await page.waitForTimeout(350);
  await expect(page).toHaveURL("/other-interests/");
  await expect(page.locator("main footer")).toBeInViewport();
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
