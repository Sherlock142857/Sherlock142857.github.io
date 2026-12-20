import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("WCAG checks for list, grid and article", async ({ page }) => {
  for (const [path, width] of [
    ["/", 1440],
    ["/?view=grid", 1440],
    ["/video-games/", 1440],
    ["/", 390],
    ["/?view=grid", 390],
    ["/rock-music/", 390],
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
  const session = await phone.newCDPSession(page);
  const swipe = async (x: number, y: number, dx: number, dy: number) => {
    const touch = async (type: "touchStart" | "touchMove" | "touchEnd", i: number) => {
      await session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x: x + (dx * i) / 6, y: y + (dy * i) / 6 }],
      });
    };
    await touch("touchStart", 0);
    for (let i = 1; i <= 6; i++) await touch("touchMove", i);
    await touch("touchEnd", 6);
  };
  await page.goto("/");
  const second = await page.locator(".entry").nth(1).getAttribute("href");
  await swipe(300, 340, -200, 5);
  await expect(page.locator(".plate")).toHaveAttribute("href", second!);
  await swipe(180, 460, 5, -190);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await expect(page.locator(".plate")).toHaveAttribute("href", second!);
  await page.goto("/rock-music/");
  await page.locator(".expand").first().tap();
  await swipe(300, 320, -200, 0);
  await expect(page.getByRole("dialog")).toContainText("Wish You Were Here");
  await phone.close();
});
