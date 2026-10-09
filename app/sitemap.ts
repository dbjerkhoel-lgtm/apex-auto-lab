import type { MetadataRoute } from "next";
import { SITE_URL } from "./site-metadata";

const routes = [
  "",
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
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date("2026-10-09T00:00:00.000Z"),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/estimate" ? 0.9 : 0.7,
  }));
}
