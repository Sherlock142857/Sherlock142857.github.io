import { defineConfig } from "astro/config";
import { site } from "./src/config/site";

const url = new URL(process.env.SITE_URL || site.url);
export default defineConfig({
  site: url.origin,
  base: url.pathname,
  trailingSlash: "always",
  devToolbar: { enabled: false },
  vite: {
    build: {
      // Keep small, self-contained page scripts available before the first
      // paint. A separate fetch can miss the first wheel events in WebKit.
      assetsInlineLimit(file, content) {
        if (file.endsWith(".js") && content.byteLength <= 8192) return true;
        return undefined;
      },
    },
  },
});
