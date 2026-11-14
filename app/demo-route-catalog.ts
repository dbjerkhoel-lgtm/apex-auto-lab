// Keep public demonstrations and synthetic document journeys working.
// Catch-all routes must not turn arbitrary/tracking paths into indexable pages.
const publicPaths = new Set([
  "/",
  "/services",
  "/services/window-tint",
  "/services/interior-exterior-detailing",
  "/services/ceramic-coating",
  "/services/paint-protection-film",
  "/services/paint-correction",
  "/services/interior-restoration",
  "/packages",
  "/estimate",
  "/gallery",
  "/about",
  "/contact",
  "/track",
  "/admin",
  "/quote",
  "/invoice",
]);

export function isSupportedDemoPath(path: string): boolean {
  if (publicPaths.has(path)) return true;
  // Actual quote/invoice references are hyphenated synthetic identifiers.
  // Keep one document segment; reject colon paths, encoded delimiters and extras.
  return /^\/(?:quote|invoice)\/[A-Za-z0-9_-]+$/.test(path);
}

export const demoPublicPaths = [...publicPaths];
