import type { Metadata } from "next";
import { defaultPages } from "./pages-default";
import { pagePath, type Page } from "./pages-schema";
import type { SiteContent } from "./schema";
import { getContent } from "./store";

// Looking up a page's sections and its Google title, description and share picture.

export function findPage(c: SiteContent, id: string): Page | undefined {
  return (c.pages as Page[]).find((p) => p.id === id) ?? defaultPages().find((p) => p.id === id);
}

/** The picture apps show when this page's link is shared. Without one, the site-wide default (layout) is used. */
export function shareImageMetadata(p: Page, title: string): Metadata {
  const img = p.shareImage;
  if (!img?.src) return {};
  const image = { url: img.src, ...(img.width && img.height ? { width: img.width, height: img.height } : {}), ...(img.alt ? { alt: img.alt } : {}) };
  return {
    openGraph: {
      type: "website",
      siteName: "SG Xpress Shipping",
      title,
      ...(p.seoDescription ? { description: p.seoDescription } : {}),
      url: pagePath(p),
      images: [image],
    },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

export async function pageMetadata(id: string): Promise<Metadata> {
  const p = findPage(await getContent(), id);
  if (!p) return {};
  const title = p.seoTitle || p.name;
  const fullTitle = `${title} | SG Xpress`;
  return {
    title: id === "home" ? { absolute: fullTitle } : title,
    ...(p.seoDescription ? { description: p.seoDescription } : {}),
    alternates: { canonical: pagePath(p) },
    ...shareImageMetadata(p, fullTitle),
  };
}
