import type { MetadataRoute } from "next";
import { SITE_URL } from "./site-metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/quote", "/invoice"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
