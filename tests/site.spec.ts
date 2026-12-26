import { test, expect, type Page } from "@playwright/test";

const activePlate = (page: Page) => page.locator(".frame:not([hidden]):not(.exiting) .plate");
const listURL = "/explore/?view=list";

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

test("Résumé is the public landing page, including old About Me links", async ({ page }) => {
  await page.goto("/about-me/");
  await expect(page).toHaveURL("/");
  await expect(page).toHaveTitle("Zening Xuan — Résumé");
  await expect(page.locator(".navigation [aria-current]")).toHaveText("Résumé");
  await expect(page.locator("h1")).toHaveText("Zening Xuan");
  await expect(page.locator(".cover img")).toBeVisible();
  for (const id of [
    "education",
    "experience",
    "research",
    "projects",
    "honors",
    "coursework",
    "skills",
  ]) {
    await expect(page.locator("main #" + id)).toBeVisible();
  }
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  await expect(page.locator("main .entry, main .next")).toHaveCount(0);
});

test("Personal numbers and links all six articles independently of the résumé", async ({
  page,
}) => {
  await page.goto("/explore/");
  await expect(page.locator(".navigation [aria-current]")).toHaveText("Personal");
  await expect(page.locator(".collection h2")).toHaveText(["Academic Interests", "Life & Culture"]);
  await expect(page.locator(".entry .ordinal")).toHaveText(["01", "02", "03", "04", "05", "06"]);
  const paths = await page
    .locator(".entry")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
  expect(new Set(paths).size).toBe(paths.length);
  expect(paths).toEqual([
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
    await expect(page.locator(".navigation [aria-current]")).toHaveText("Personal");
    await expect(page.locator(".folio")).toHaveText(`0${index + 1} / 06`);
    if (index + 1 < paths.length)
      await expect(page.locator(".next")).toHaveAttribute("href", paths[index + 1]);
    else await expect(page.locator(".next")).toHaveCount(0);
    await expect(page.locator("article p").first()).toBeVisible();
    await expect(page.locator(".cover img")).toHaveJSProperty("complete", true);
    await noOverflow(page);
    await page.setViewportSize({ width: 320, height: 568 });
    await noOverflow(page);
    await page.setViewportSize({ width: 1440, height: 900 });
  }
});

test("rapid preview changes, keyboard navigation and history", async ({ page }) => {
  await page.goto(listURL);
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
  await page.goto(listURL);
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
  await page.locator('.entry[data-id="video-games"]').click();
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
  const sizes = [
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
  ];
  for (const path of ["/", "/explore/", listURL]) {
    await page.goto(path);
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await noOverflow(page);
      if (path !== listURL) continue;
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
  }
});

test("reduced motion and keyboard focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(listURL);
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
  await page.locator('main a[href="/explore/"]').last().click();
  await expect(page.locator(".entry")).toHaveCount(6);
  await page.locator('.entry[data-id="mathematics"]').click();
  await expect(page.locator("h1")).toHaveText("Mathematics");
  const next = page.locator('a[rel="next"]');
  await expect(next).toHaveAccessibleName(/up next deep learning/i);
  await expect(next.locator(".cue-scroll")).toBeHidden();
  await next.click();
  await expect(page).toHaveURL("/deep-learning/");
  await page.locator(".back").first().click();
  await expect(page.locator(".entry").first()).toBeVisible();
  await page.locator(".navigation").getByRole("link", { name: "Résumé" }).click();
  await expect(page).toHaveURL("/");
  await page.close();
});

test("wheel momentum moves only once and never captures page zoom", async ({ page }) => {
  await page.goto(listURL);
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
  await page.goto(listURL);
  const second = page.locator('.frame[data-panel="deep-learning"] img');
  const source = await second.evaluate((image: HTMLImageElement) => image.src);
  const expected = await page
    .locator('.frame[data-panel="quantitative-research"] img')
    .getAttribute("alt");
  await page.route(source, async (route) => {
    await release;
    await route.continue();
  });
  const next = page.getByRole("button", { name: "Next entry" });
  await next.click();
  await expect(page.locator('.entry[data-id="deep-learning"]')).toHaveAttribute(
    "data-selected",
    "",
  );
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
  await page.locator(".contents summary").click();
  await page.locator(".contents details a").nth(2).click();
  await expect(page.locator(".contents details")).not.toHaveAttribute("open", "");
  const title = page.getByRole("heading", { name: "Death Stranding" });
  await expect(title).toBeInViewport();
  await expect.poll(async () => Math.round((await title.boundingBox())!.y)).toBeLessThan(160);
  const contents = (await page.locator(".contents summary").boundingBox())!;
  expect((await title.boundingBox())!.y).toBeGreaterThanOrEqual(
    Math.floor(contents.y + contents.height),
  );
});

test("only title words change the preview and selection is immediate", async ({ page }) => {
  await page.goto(listURL);
  await page.evaluate(() => document.fonts.ready);
  const deep = page.locator('.entry[data-id="deep-learning"]');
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
  await expect(page.locator(".entry[data-selected]")).toHaveAttribute("href", "/mathematics/");
  // Leave immediately. A dwell timer would miss this movement.
  await page.mouse.move(second.x + second.width / 2, y);
  await page.mouse.move(720, y);
  await expect(deep).toHaveAttribute("data-selected", "");
  await expect(activePlate(page)).toHaveAttribute("href", "/deep-learning/");
  await page.locator('.entry[data-id="rock-music"] .ordinal').click();
  await expect(page).toHaveURL("/rock-music/");
});

test("reversing across titles settles on one interactive preview", async ({ page }) => {
  await page.goto(listURL);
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
    "quantitative-research",
    "deep-learning",
    "video-games",
    "deep-learning",
    "quantitative-research",
    "mathematics",
  ]) {
    const word = page.locator(`.entry[data-id="${id}"] .word`).first();
    const rect = (await word.boundingBox())!;
    await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
    await expect(activePlate(page)).toHaveAttribute("href", `/${id}/`);
  }
  await expect(page.locator(".frame:visible")).toHaveCount(1);
  await expect(page.locator(".frame.entering, .frame.exiting")).toHaveCount(0);
  await activePlate(page).click();
  await expect(page).toHaveURL("/mathematics/");
});

test("mobile history keeps Résumé separate from the selected entry in Personal", async ({
  browser,
}) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  await page.goto("/");
  await page.locator('main a[href="/explore/"]').last().tap();
  await page.locator('.entry[data-id="deep-learning"]').tap();
  await expect(page).toHaveURL("/deep-learning/");
  await page.goBack();
  await expect(page).toHaveURL("/explore/");
  await expect(page.locator(".index")).toHaveAttribute("data-view", "grid");
  await page.goBack();
  await expect(page).toHaveURL("/");
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Zening Xuan");
  await expect(page.locator(".cover img")).toBeVisible();
  await page.goto("/deep-learning/");
  await page.locator(".back").first().tap();
  await expect(page).toHaveURL("/explore/");
  await page.getByRole("button", { name: "List", exact: true }).tap();
  await expect(activePlate(page)).toHaveAttribute("href", "/deep-learning/");
  await page.reload();
  await expect(activePlate(page)).toHaveAttribute("href", "/mathematics/");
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

test("the two header links switch spaces only on activation and return to the right cover", async ({
  page,
}) => {
  await page.goto("/");
  const nav = page.locator(".navigation");
  const personal = nav.getByRole("link", { name: "Personal" });
  const resume = nav.getByRole("link", { name: "Résumé" });
  await expect(nav.getByRole("link")).toHaveCount(2);
  await personal.hover();
  await expect(page.locator(".masthead [aria-expanded]")).toHaveCount(0);
  await expect(page).toHaveURL("/");
  await expect(resume).toHaveAttribute("aria-current", "page");
  await personal.click();
  await expect(page).toHaveURL("/explore/");
  await expect(page.locator(".index")).toHaveAttribute("data-view", "grid");
  await page.locator('.entry[data-id="rock-music"]').click();
  await expect(page).toHaveURL("/rock-music/");
  await expect(personal).toHaveAttribute("aria-current", "location");
  await personal.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".entry[data-selected]")).toHaveAttribute("href", "/rock-music/");
  await resume.click();
  await expect(page).toHaveURL("/");
  await expect(page.locator("h1")).toBeInViewport();
});

test("research shortcuts stay inside the résumé and the active switch returns to the top", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  const shortcuts = page.locator(".resume-links a");
  await expect(shortcuts).toHaveText([
    "Education",
    "Internship",
    "Research Experience",
    "Projects",
    "Honors",
  ]);
  await expect(page.locator("#education h2")).toBeInViewport();
  await shortcuts.filter({ hasText: "Research Experience" }).click();
  await expect(page).toHaveURL("/#research");
  await expect(page.locator("#research h2")).toBeInViewport();
  await page.locator(".navigation [aria-current]").click();
  await expect(page).toHaveURL("/#top");
  await expect(page.locator("h1")).toBeInViewport();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test("both spaces stay one tap away on phones, including deep links", async ({ browser }) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 375, height: 667 },
    reducedMotion: "reduce",
  });
  await page.goto("/video-games/");
  const nav = page.locator(".navigation");
  await expect(page.getByRole("button", { name: "Menu" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Personal" })).toBeInViewport();
  await nav.getByRole("link", { name: "Résumé" }).tap();
  await expect(page).toHaveURL("/");
  await page.locator(".resume-links").getByRole("link", { name: "Projects" }).tap();
  await expect(page).toHaveURL("/#projects");
  await expect(page.locator("#projects h2")).toBeInViewport();
  await expect(nav).toBeInViewport();
  await nav.getByRole("link", { name: "Personal" }).tap();
  await expect(page).toHaveURL("/explore/");
  await expect(nav.locator("[aria-current]")).toHaveText("Personal");
  await page.locator(".signature").tap();
  await expect(page).toHaveURL("/");
  await page.goto("/other-interests/");
  await nav.getByRole("link", { name: "Personal" }).tap();
  await expect(page.locator('.entry[data-id="other-interests"]')).toBeInViewport({ ratio: 1 });
  await page.close();
});
