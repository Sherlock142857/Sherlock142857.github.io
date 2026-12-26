# Zening Xuan · Personal Index

[The site](https://sherlock142857.github.io/) opens with a public résumé at `/`. The **Personal** gallery at `/explore/` introduces six essays grouped under Academic Interests and Life & Culture. Astro renders each page as English HTML. The pages work on a static host, including direct links, browser history, and reading with JavaScript disabled.

## Start locally

Use Node.js 24 (24.16 or later) with its bundled npm. The repository includes an `.nvmrc`. With nvm, run `nvm install` and `nvm use` in the project directory. On Windows, install Node 24 and use the same npm commands in PowerShell.

```sh
npm ci
npm run dev
```

Open the local address printed by Astro, normally [localhost:4321](http://localhost:4321). No account, database, API key, or environment file is required.

On the prepared Mac checkout, run `source .local/activate` from the repository root to use the local Node, npm, and Playwright browsers in your terminal. Git ignores this directory. New clones use their own Node installation.

## Editing guide

Start in [src/config](src/config). Changes to content flow through to the index, article pages, navigation, metadata, and sitemap when you build.

| Change                                                                      | File                                |
| --------------------------------------------------------------------------- | ----------------------------------- |
| Name, local time zone, email, optional social links, domain and description | [site.ts](src/config/site.ts)       |
| English labels and switches for the clock, motion, swiping and wheel input  | [site.ts](src/config/site.ts)       |
| Reading order, article numbering and navigation                             | [index.ts](src/config/index.ts)     |
| Introduction, GitHub, portrait and public résumé                            | [profile.ts](src/config/profile.ts) |
| Essays, quotes, captions and links                                          | [entries/](src/config/entries)      |
| Content types                                                               | [types.ts](src/config/types.ts)     |
| Color, font stacks, type scale, gutters, page width and transition timing   | [theme.css](src/config/theme.css)   |
| Cover and gallery originals                                                 | [src/assets/](src/assets)           |

### Update the public profile

Edit `site.email` once for the selectable address, copy button and mail link. Use [profile.ts](src/config/profile.ts) for the homepage. Each résumé section has a stable fragment ID, a title and an ordered list of items. Set `shortcut: true` to link to the section from the introduction. Set a string such as `shortcut: "Honors"` to give it a shorter link label. Keep the original résumé outside the repository. Copy only material intended for public display, omitting private phone numbers, employer names and any private email address. Printing the homepage produces a compact text version.

To switch from the résumé to the essays, follow **Personal** in the header or **Explore my interests** at the foot of the page. Continuous reading starts and ends within the essay collection. Keep this boundary when adding sections. The former `/about-me/` address redirects to the homepage.

### Add an article

1. Copy [mathematics.ts](src/config/entries/mathematics.ts) to a new file in the same directory. Rename the exported constant and give the entry a unique lowercase, hyphenated ID such as `research-notes`. Keep published IDs stable so existing links keep working.
2. Follow the [cover design guide](docs/covers.md) for new artwork. Import the SVG from `src/assets/covers/` and describe the composition in `cover.alt`. Photographs fill the frame by default. Use `fit: "contain"` for raster illustrations that need to keep their edges.
3. Set the title, short subtitle and sections. Every section can have a heading, paragraphs, a quote, links or a gallery. Headings populate the reading menu. See [video-games.ts](src/config/entries/video-games.ts) for a mixed layout. To add a project to an existing essay, append a section with a heading, paragraphs and optional `links: [{ label, href }]`.
4. Add the entry to the appropriate collection in `groups` in [index.ts](src/config/index.ts). Its position sets its number and reading order. The build rejects duplicate IDs, invalid slugs and entries without content.
5. Run `npm run format`, `npm run check` and `npm test`. Check the longest title on a narrow screen. Update content-specific test cases when renaming or removing an article referenced by a test.

### Images and fonts

Keep the full-resolution sources in Git. [Photo.astro](src/components/Photo.astro) uses Astro and Sharp to produce responsive WebP images and JPEG fallbacks at build time. Covers are capped at 1440 pixels wide and gallery images at 1920. Smaller originals keep their native limit. The browser chooses a width using the layout and screen density. The opening cover has high fetch priority. Hidden previews and offscreen gallery images load on demand.

The index, article and next article preview share one SVG per illustrated entry. The build also renders each cover as a JPEG for social previews. Only use trusted, local SVG sources. The opening photograph and previous covers remain in [fields/](src/assets/fields/).

The Latin variable Inter font is served locally and preloaded by [Page.astro](src/layouts/Page.astro). When replacing it, update the preload, the font face in [base.css](src/styles/base.css), the family in [theme.css](src/config/theme.css) and the [font license](public/inter-license.txt). Static files under `public/` are copied unchanged. Astro fingerprints generated images, styles, scripts and fonts for cache reuse. The hosting provider sets HTTP cache lifetimes.

## Interaction and layout

- The header keeps **Résumé** and **Personal** visible on every page, including phones. Both are links. The selected link returns to the top of its directory or résumé. In an essay, **Personal** returns to its cover. The name and logo always lead to the top of the résumé.
- **Personal** opens in Grid view. Choose List or visit `/explore/?view=list` to use the large preview. Moving the mouse over a title word in the desktop list updates the preview immediately. Moving across numbers, arrows or whitespace keeps the current preview. Keyboard focus also updates it. Use the arrow keys, the circular controls, or the wheel when the full list fits the viewport. Open an entry with a link or Enter. Grid view shows every top-level cover.
- Browser history can restore the last view. A return link with `?entry=...` selects its entry once and clears that parameter from the address bar.
- **Contact** opens a mail client. The plain address is selectable without JavaScript. The copy button uses the clipboard when available and selects the text if the browser blocks copying.
- In List view phones put the preview first. Swipe it horizontally or tap the controls. Vertical scrolling and pinch zoom remain native. Portrait tablets use a wide preview and two columns of links.
- Article navigation follows the current section. On a phone, tap **On this page** to open the chapter list. Enlarge gallery images with the plus button. Use left and right arrows or swipe, then press Escape or use the close button.
- Once the **Up next** title is fully visible, a light two-finger scroll down anywhere on the page continues to the next article. You can keep scrolling slowly or push again as a fling slows down. The ring follows the gesture. A partial pull springs back, and scrolling up or pressing Escape cancels a turn. Scroll inertia alone should leave you on the current article.
- With a mouse, click **Up next** or scroll once more at the bottom. On a touchscreen, swipe up from the bottom of the article until the ring fills, then release. With focus on the page, Page Down and Space also continue from the bottom. Back restores your reading position.
- The reading order follows the index. The last essay ends with a link back to the index. Set `features.scrollToNext` to `false` in [site.ts](src/config/site.ts) for link-only navigation. The `wheel` and `swipe` switches control the corresponding gestures on the index and in the reader.
- Motion respects the system setting. Where supported, a browser can prefetch the next document near the footer and move its title and cover into the next page using the View Transition API. The link also works without scripts. Older `#/field/<id>` links redirect to `/<id>/` with JavaScript enabled.

[Pages](src/pages) define routes and the sitemap. [Components](src/components) own reusable markup and localized behavior. [Scripts](src/scripts) handle preview loading and input. [Styles](src/styles) hold shared rules and the page layouts.

## Checks and preview

Install test browsers once per machine and after upgrading Playwright.

```sh
npx playwright install chromium firefox webkit
npm run check
npm test
npm run preview
```

| Command                                    | Purpose                                                               |
| ------------------------------------------ | --------------------------------------------------------------------- |
| `npm run format`                           | Format source files, styles and documentation                         |
| `npm run check`                            | Check formatting, run ESLint and run Astro’s strict TypeScript checks |
| `npm run build`                            | Generate the static production site in `dist/`                        |
| `npm run preview`                          | Serve the current production build locally                            |
| `npm test`                                 | Build and run the full browser suite                                  |
| `npm run test:browser`                     | Run tests against an existing build on port 4329                      |
| `npm run test:browser -- --project=webkit` | Run one engine                                                        |

The suite checks navigation, direct URLs, responsive layouts, late images, reduced motion, keyboard and focus behavior, gallery controls, and script-free reading. [Continuation tests](tests/continuation.spec.ts) cover scroll intent, cancellation, browser history and the reading order. Chromium also runs axe scans and native touch input tests. Set `PW_CHANNEL` to `chrome` or `msedge` to use an installed browser for the Chromium project. Failure traces go to `test-results/`.

Use `npm ci` for a reproducible checkout. Commit `package-lock.json` with intentional dependency changes. The scoped `css-what` override covers SVGO’s selector parser. Revisit it when upgrading SVGO or Astro.

## Publish to GitHub Pages

Set **Settings → Pages → Source** to **GitHub Actions**. The [workflow](.github/workflows/deploy.yml) checks pull requests and builds the site on pushes to `main`. It tests Chromium, Firefox and WebKit on Linux and Edge on Windows. Deployment waits for both jobs. A manual run from the Actions tab on `main` can republish the same commit.

After reviewing and committing the desired changes on `main`, publish with `git push origin main`. The workflow uploads only `dist/`. For another static host, run `npm run build` and publish that directory.

The default origin comes from `site.url`. To build for another domain or a subdirectory, set the build-time environment variable `SITE_URL` to the full public URL with a trailing slash. For example, run `SITE_URL=https://example.org/index/ npm run build` in a POSIX shell. In PowerShell, set `$env:SITE_URL = "https://example.org/index/"` before building. Use the same value when previewing. Public URLs determine the base path, canonical links, social images and sitemap. Keep secrets out of site content and configuration.
