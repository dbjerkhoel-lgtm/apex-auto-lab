import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteApp from "../site-app-v2";
import { metadataForPath } from "../site-metadata";
import { isSupportedDemoPath } from "../demo-route-catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug = [] } = await params;
  const path = `/${slug.join("/")}`;
  if (!isSupportedDemoPath(path)) notFound();
  return metadataForPath(path);
}

export default async function RoutedPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug = [] } = await params;
  if (!isSupportedDemoPath(`/${slug.join("/")}`)) notFound();
  return <SiteApp />;
}
