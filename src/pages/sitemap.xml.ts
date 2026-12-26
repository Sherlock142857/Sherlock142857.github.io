import type { APIRoute } from "astro";
import { base, explorePath, entries, entryPath } from "../config";

export const GET: APIRoute = ({ site }) => {
  const urls = [base, explorePath, ...entries.map((entry) => entryPath(entry.id))];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((path) => `<url><loc>${new URL(path, site)}</loc></url>`).join("")}</urlset>`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
