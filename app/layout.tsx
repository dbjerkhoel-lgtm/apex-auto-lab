import type { Metadata } from "next";
import "./globals.css";
import "./after-hours.css"; // Public studio atmosphere and thumb-sized estimate controls.
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site-metadata";
import { HitsDemoNav } from "../components/hits-demo-nav";
import { GuidedDemoTour } from "../components/guided-demo-tour";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${SITE_NAME} | Precision in Every Detail`,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Precision in Every Detail`,
    description: SITE_DESCRIPTION,
    url: "/",
    images: [{ url: "/apex-hero.png", alt: "A fictional premium vehicle in the APEX AUTO LAB studio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Precision in Every Detail`,
    description: SITE_DESCRIPTION,
    images: ["/apex-hero.png"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <HitsDemoNav />
        {children}
        <GuidedDemoTour />
      </body>
    </html>
  );
}
