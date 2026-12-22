import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageView } from "@/components/page-view";
import { getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  const page = getPage("/");
  return page ? pageMetadata(page) : {};
}

export default function HomePage() {
  const page = getPage("/");
  if (!page) notFound();
  return <PageView page={page} />;
}
