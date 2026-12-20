import type { APIRoute } from "astro";

// A family of rotated ellipses forms the index mark.
export const GET: APIRoute = () => {
  const paths = Array.from(
    { length: 16 },
    (_, i) => `<ellipse cx="32" cy="21" rx="13" ry="19" transform="rotate(${i * 22.5} 32 32)"/>`,
  );
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#191917" stroke-width="1.9">${paths.join("")}</svg>`,
    { headers: { "Content-Type": "image/svg+xml" } },
  );
};
