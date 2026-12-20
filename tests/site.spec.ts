import { test, expect, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && response.request().resourceType() !== "document")
      throw Error(response.url());
  });
});

async function noOverflow(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
}

test("every entry is readable, indexable and linked into a loop", async ({ page }) => {
  await page.goto("/");
  const paths = await page
    .locator(".entry")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
  expect(new Set(paths).size).toBe(paths.length);
  expect(paths.length).toBeGreaterThan(0);
  for (const [index, path] of paths.entries()) {
    const response = await page.goto(path);
    expect(response?.ok()).toBeTruthy();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    const title = await page.locator("h1").innerText();
    expect(await page.title()).toContain(title);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      new RegExp(path + "$"),
    );
    await expect(page.locator(".next")).toHaveAttribute("href", paths[(index + 1) % paths.length]);
    await expect(page.locator("article p").first()).toBeVisible();
    await expect(page.locator(".cover img")).toHaveJSProperty("complete", true);
    await noOverflow(page);
    await page.setViewportSize({ width: 320, height: 568 });
    await noOverflow(page);
    await page.setViewportSize({ width: 1440, height: 900 });
  }
});

test("rapid preview changes, keyboard navigation and history", async ({ page }) => {
  await page.goto("/");
  const targets = await page
    .locator(".entry")
    .evaluateAll((items) => items.map((item) => item.getAttribute("href")!));
  await page.getByRole("button", { name: "Next entry" }).click();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowUp");
  await expect(page.locator(".entry").nth(1)).toHaveAttribute("data-selected", "");

  await expect(page.locator(".plate")).toHaveAttribute("href", targets[1]);
  await page.locator(".entry").nth(2).hover();
  await expect(page.locator(".caption:visible")).toHaveAttribute("href", targets[2]);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".plate")).toHaveAttribute("href", targets[3]);
  await page.locator(".plate").click();
  await expect(page).toHaveURL(targets[3]);
  await page.goBack();
  await expect(page.locator(".entry[data-selected]")).toHaveAttribute("href", targets[3]);
});

test("grid, deep links, next entry, and return to the right cover", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Grid" }).click();
  await expect(page.locator(".viewer")).toBeHidden();
  await page.locator('[data-id="video-games"]').click();
  await expect(page.locator("h1")).toHaveText("Video Games");
  const next = await page.locator(".next").getAttribute("href");
  await page.locator(".next").click();
  await expect(page).toHaveURL(next!);
  await page.locator(".back").first().click();
  await expect(page.locator(".entry[data-selected]")).toHaveAttribute("href", next!);
  await page.goto("/#/field/deep-learning");
  await expect(page).toHaveURL(/\/deep-learning\/$/);
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Deep Learning");
});

test("gallery uses full-size images, traps focus and closes with Escape", async ({ page }) => {
  await page.goto("/video-games/");
  const first = page.getByRole("button", { name: "Enlarge Elden Ring" });
  await first.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("img")).toHaveAttribute("sizes", "96vw");
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toContainText("Dark Souls III");
  await page.keyboard.press("ArrowLeft");
  await expect(dialog).toContainText("Elden Ring");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();
});

test("comfortable widths and a usable short desktop viewport", async ({ page }) => {
  await page.goto("/");
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [640, 360],
    [760, 1024],
    [768, 1024],
    [1024, 680],
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
    [2560, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await noOverflow(page);
    if (width >= 1024)
      expect(
        await page.evaluate(() => document.documentElement.scrollHeight),
        String(width),
      ).toBeLessThanOrEqual(height + 1);
    if (width <= 400)
      expect((await page.locator(".plate:visible").boundingBox())!.y).toBeLessThan(height / 2);
  }
});

test("reduced motion and keyboard focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const second = await page.locator(".entry").nth(1).getAttribute("href");
  await page.locator(".entry").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".entry").nth(1)).toBeFocused();
  await expect(page.locator(".plate")).toHaveAttribute("href", second!);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(second!);
});

test("the static version works without scripts", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/");
  await page.locator('[data-id="about-me"]').click();
  await expect(page.locator("h1")).toHaveText("About Me");
  await page.locator(".back").first().click();
  await expect(page.locator(".entry").first()).toBeVisible();
  await page.close();
});

test("wheel momentum moves only once and never captures page zoom", async ({ page }) => {
  await page.goto("/");
  const main = page.locator("main");
  for (const deltaY of [61, 52, 38, 26, 10]) {
    await main.dispatchEvent("wheel", { deltaY });
  }
  await expect(page.locator(".entry").nth(1)).toHaveAttribute("data-selected", "");
  await main.dispatchEvent("wheel", { deltaY: -100, ctrlKey: true });
  await expect(page.locator(".entry").nth(1)).toHaveAttribute("data-selected", "");
  await page.setViewportSize({ width: 850, height: 390 });
  await main.dispatchEvent("wheel", { deltaY: -90 });
  await expect(page.locator(".entry").nth(1)).toHaveAttribute("data-selected", "");
});

test("a late image cannot overwrite a newer selection", async ({ page }) => {
  let resume!: () => void;
  const release = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.goto("/");
  const second = page.locator(".frame").nth(1);
  const source = await second.locator("source").getAttribute("srcset");
  const expected = await page.locator(".frame").nth(2).locator("img").getAttribute("alt");
  await page.route(
    (url) => source!.includes(url.pathname),
    async (route) => {
      await release;
      await route.continue();
    },
  );
  const next = page.getByRole("button", { name: "Next entry" });
  await next.click();
  await expect(page.locator(".entry").nth(1)).toHaveAttribute("data-selected", "");
  await next.click();
  const visible = page.locator(".frame:not([hidden]):not(.exiting) img");
  await expect(visible).toHaveAttribute("alt", expected!);
  resume();
  await expect(page.locator(".frame").nth(1).locator("img")).toHaveJSProperty("complete", true);
  await expect(visible).toHaveAttribute("alt", expected!);
  await expect(page.locator(".frame:visible")).toHaveCount(1);
});

test("mobile contents jump stays below the reading controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/video-games/");
  await page.locator("summary").click();
  await page.locator(".contents details a").nth(2).click();
  await expect(page.locator(".contents details")).not.toHaveAttribute("open", "");
  const title = page.getByRole("heading", { name: "Death Stranding" });
  await expect(title).toBeInViewport();
  await expect.poll(async () => Math.round((await title.boundingBox())!.y)).toBeLessThan(80);
  expect((await title.boundingBox())!.y).toBeGreaterThan(48);
});
