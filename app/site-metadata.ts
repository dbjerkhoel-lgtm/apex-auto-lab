import type { Metadata } from "next";

export const SITE_URL = "https://apex-auto-lab.handsinthesmoke.com";
export const SITE_NAME = "APEX AUTO LAB";
export const SITE_DESCRIPTION =
  "Premium automotive tint, detailing, ceramic coating, paint protection, correction, and interior restoration.";

const routeCopy: Record<string, { title: string; description: string }> = {
  "/services": {
    title: "Automotive Services | APEX AUTO LAB",
    description: "Explore fictional premium tint, detailing, coating, paint protection, correction, and restoration services.",
  },
  "/services/window-tint": {
    title: "Window Tint | APEX AUTO LAB",
    description: "Explore APEX window-tint packages, benefits, and fictional finish examples.",
  },
  "/services/interior-exterior-detailing": {
    title: "Interior & Exterior Detailing | APEX AUTO LAB",
    description: "Explore material-safe interior and exterior detailing packages from APEX AUTO LAB.",
  },
  "/services/ceramic-coating": {
    title: "Ceramic Coating | APEX AUTO LAB",
    description: "Explore preparation-led ceramic coating packages and fictional protected finishes.",
  },
  "/services/paint-protection-film": {
    title: "Paint Protection Film | APEX AUTO LAB",
    description: "Explore paint protection film coverage and illustrative APEX packages.",
  },
  "/services/paint-correction": {
    title: "Paint Correction | APEX AUTO LAB",
    description: "Explore measured paint-correction packages and fictional before-and-after results.",
  },
  "/services/interior-restoration": {
    title: "Interior Restoration | APEX AUTO LAB",
    description: "Explore fictional upholstery and trim restoration services from APEX AUTO LAB.",
  },
  "/packages": {
    title: "Service Packages | APEX AUTO LAB",
    description: "Compare illustrative APEX service packages, vehicle types, options, and add-ons.",
  },
  "/estimate": {
    title: "Build an Estimate | APEX AUTO LAB",
    description: "Build a fictional, session-local automotive service estimate with APEX AUTO LAB.",
  },
  "/gallery": {
    title: "Automotive Gallery | APEX AUTO LAB",
    description: "Explore fictional, aligned before-and-after automotive finish studies across every APEX service.",
  },
  "/about": {
    title: "About APEX AUTO LAB",
    description: "Learn about the fictional premium automotive studio created by Hands in the Smoke.",
  },
  "/contact": {
    title: "Contact | APEX AUTO LAB",
    description: "Explore the fictional APEX AUTO LAB contact and service inquiry experience.",
  },
  "/track": {
    title: "Track a Demo Job | APEX AUTO LAB",
    description: "Follow a fictional APEX service journey from request through completion.",
  },
  "/admin": {
    title: "Owner Command Center | APEX AUTO LAB",
    description: "Explore the fictional, session-isolated APEX AUTO LAB business operations demonstration.",
  },
};

export function metadataForPath(path: string): Metadata {
  const copy = routeCopy[path] ?? {
    title: `${SITE_NAME} | Precision in Every Detail`,
    description: SITE_DESCRIPTION,
  };
  const canonical = new URL(path, SITE_URL).toString();
  const privateDemo = path.startsWith("/admin") || path.startsWith("/quote") || path.startsWith("/invoice");

  return {
    ...copy,
    alternates: { canonical },
    robots: privateDemo ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: copy.title,
      description: copy.description,
      url: canonical,
      images: [{ url: `${SITE_URL}/apex-hero.png`, alt: "A fictional premium vehicle in the APEX AUTO LAB studio" }],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: [`${SITE_URL}/apex-hero.png`],
    },
  };
}
