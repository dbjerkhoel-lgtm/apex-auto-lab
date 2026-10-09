import type { Metadata } from "next";
import SiteApp from "../site-app-v2";
import { metadataForPath } from "../site-metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug = [] } = await params;
  return metadataForPath(`/${slug.join("/")}`);
}

export default function RoutedPage() { return <SiteApp />; }
