import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "APEX AUTO LAB | Precision in Every Detail",
  description: "Premium automotive tint, detailing, ceramic coating, paint protection, correction, and interior restoration.",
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
      <body>{children}</body>
    </html>
  );
}
