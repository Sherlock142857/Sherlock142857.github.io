import { test, expect, type Page } from "@playwright/test";

const activePlate = (page: Page) => page.locator(".frame:not([hidden]):not(.exiting) .plate");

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
  expect(paths).toEqual([
    "/about-me/",
    "/mathematics/",
    "/deep-learning/",
    "/quantitative-research/",
    "/video-games/",
    "/rock-music/",
    "/other-interests/",
  ]);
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

  await expect(activePlate(page)).toHaveAttribute("href", targets[1]);
  await page.locator(".entry").nth(2).hover();
  await expect(page.locator(".caption:visible")).toHaveAttribute("href", targets[2]);
  await page.keyboard.press("ArrowRight");
  await expect(activePlate(page)).toHaveAttribute("href", targets[3]);
  await activePlate(page).click();
  await expect(page).toHaveURL(targets[3]);
  await page.goBack();
  await expect(page.locator(".entry[data-selected]")).toHaveAttribute("href", targets[3]);
});

test("grid, deep links, next entry, and return to the right cover", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Grid" }).click();
  await expect(page.locator(".viewer")).toBeHidden();
  const covers = page.locator(".thumb img");
  await expect(covers).toHaveCount(await page.locator(".entry").count());
  await expect
    .poll(() =>
      covers.evaluateAll((images: HTMLImageElement[]) =>
        images.every((image) => image.naturalWidth > 0),
      ),
    )
    .toBe(true);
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
    [375, 812],
    [390, 844],
    [540, 360],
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
    if (width <= 400) {
      expect((await page.locator(".plate:visible").boundingBox())!.y).toBeLessThan(height / 2);
      expect((await page.locator(".signature").boundingBox())!.height).toBeLessThan(50);
    }
  }
});

test("reduced motion and keyboard focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const second = await page.locator(".entry").nth(1).getAttribute("href");
  await page.locator(".entry").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".entry").nth(1)).toBeFocused();
  await expect(activePlate(page)).toHaveAttribute("href", second!);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(second!);
});

test("the static version works without scripts", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/");
  await expect(page.locator(".address")).toBeVisible();
  await expect(page.locator(".email button")).toBeHidden();
  await expect(page.locator(".entry")).toHaveCount(7);
  await page.locator('[data-id="about-me"]').click();
  await expect(page.locator("h1")).toHaveText("About Me");
  const next = page.locator('a[rel="next"]');
  await expect(next).toHaveAccessibleName(/up next mathematics/i);
  await expect(next.locator(".cue-scroll")).toBeHidden();
  await next.click();
  await expect(page).toHaveURL("/mathematics/");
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
  await page.goto("/?entry=about-me");
  const second = page.locator('[data-panel="mathematics"] img');
  const source = await second.evaluate((image: HTMLImageElement) => image.src);
  const expected = await page.locator('[data-panel="deep-learning"] img').getAttribute("alt");
  await page.route(source, async (route) => {
    await release;
    await route.continue();
  });
  const next = page.getByRole("button", { name: "Next entry" });
  await next.click();
  await expect(page.locator('[data-id="mathematics"]')).toHaveAttribute("data-selected", "");
  await expect(second).toHaveJSProperty("complete", false);
  await next.click();
  const visible = page.locator(".frame:not([hidden]):not(.exiting) img");
  await expect(visible).toHaveAttribute("alt", expected!);
  resume();
  await expect(second).toHaveJSProperty("complete", true);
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

test("only title words change the preview and selection is immediate", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const deep = page.locator('[data-id="deep-learning"]');
  const first = (await deep.locator(".word").first().boundingBox())!;
  const second = (await deep.locator(".word").last().boundingBox())!;
  const arrow = (await deep.locator(".arrow").boundingBox())!;
  const ordinal = (await deep.locator(".ordinal").boundingBox())!;
  const y = first.y + first.height / 2;
  await page.mouse.move(720, 420);
  await page.mouse.move(720, 899, { steps: 12 });
  await page.mouse.move(ordinal.x + 6, 250);
  await page.mouse.move(ordinal.x + 6, 899, { steps: 18 });
  await page.mouse.move(arrow.x + arrow.width / 2, arrow.y + arrow.height / 2);
  await page.mouse.move(first.x + first.width / 2, first.y + 1);
  await page.mouse.move((first.x + first.width + second.x) / 2, y);
  await expect(page.locator(".entry[data-selected]")).toHaveAttribute("href", "/about-me/");
  // Leave immediately. A dwell timer would miss this movement.
  await page.mouse.move(second.x + second.width / 2, y);
  await page.mouse.move(720, y);
  await expect(deep).toHaveAttribute("data-selected", "");
  await expect(activePlate(page)).toHaveAttribute("href", "/deep-learning/");
  await page.locator('[data-id="rock-music"] .ordinal').click();
  await expect(page).toHaveURL("/rock-music/");
});

test("reversing across titles settles on one interactive preview", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await document.fonts.ready;
    const covers = document.querySelectorAll<HTMLImageElement>(".frame img");
    await Promise.all(
      Array.from(covers, (image) => {
        image.loading = "eager";
        return image.decode();
      }),
    );
  });
  for (const id of [
    "mathematics",
    "deep-learning",
    "video-games",
    "deep-learning",
    "mathematics",
    "about-me",
  ]) {
    const word = page.locator(`[data-id="${id}"] .word`).first();
    const rect = (await word.boundingBox())!;
    await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
    await expect(activePlate(page)).toHaveAttribute("href", `/${id}/`);
  }
  await expect(page.locator(".frame:visible")).toHaveCount(1);
  await expect(page.locator(".frame.entering, .frame.exiting")).toHaveCount(0);
  await activePlate(page).click();
  await expect(page).toHaveURL("/about-me/");
});

test("mobile reload starts with the profile even after returning from Deep Learning", async ({
  browser,
}) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  await page.goto("/");
  await expect(activePlate(page)).toHaveAttribute("href", "/about-me/");
  await page.locator('[data-id="deep-learning"]').tap();
  await expect(page).toHaveURL("/deep-learning/");
  await page.goBack();
  await expect(activePlate(page)).toHaveAttribute("href", "/about-me/");
  await page.reload();
  await expect(activePlate(page)).toHaveAttribute("href", "/about-me/");

  await page.goto("/deep-learning/");
  await page.locator(".back").first().tap();
  await expect(activePlate(page)).toHaveAttribute("href", "/deep-learning/");
  await expect(page).toHaveURL("/");
  await page.reload();
  await expect(activePlate(page)).toHaveAttribute("href", "/about-me/");
  await page.close();
});

test("email is selectable text, copy works and access denial falls back to selection", async ({
  page,
}) => {
  await page.goto("/");
  const email = page.locator(".address");
  const value = await email.innerText();
  await expect(page.locator(".contact")).toHaveAttribute("href", "mailto:" + value);
  expect(await email.evaluate((node) => node.closest("a, button") === null)).toBe(true);
  // Keep the machine's clipboard untouched.
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          document.body.dataset.copied = text;
        },
      },
    });
  });
  const button = page.getByRole("button", { name: "Copy email address" });
  await button.click();
  await expect(page.locator("body")).toHaveAttribute("data-copied", value);
  await expect(page.getByRole("status")).toHaveText("Copied");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await button.click();
  await expect(page.getByRole("status")).toContainText("selected");
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(value);
});
