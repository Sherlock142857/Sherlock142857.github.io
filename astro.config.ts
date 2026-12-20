import { defineConfig } from "astro/config";
import { site } from "./src/config/site";

const url = new URL(process.env.SITE_URL || site.url);
export default defineConfig({
  site: url.origin,
  base: url.pathname,
  trailingSlash: "always",
  devToolbar: { enabled: false },
});
