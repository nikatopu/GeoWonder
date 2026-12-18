import { htmlToText, truncate } from "@/lib/seo";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/lib/i18n";

/** Pure article helpers. Safe to import from client components — no Prisma here. */

/** Articles per listing page — shared by the server page and the client view. */
export const ARTICLES_PAGE_SIZE = 9;

type ArticleLike = {
  title: string;
  content: string;
  metaDescription?: string | null;
};

/** The first <img> in rich-text HTML, used as a fallback feature image. */
export function firstImageInHtml(
  html: string
): { src: string; alt: string } | null {
  const tag = html.match(/<img\b[^>]*>/i)?.[0];
  if (!tag) return null;
  const src = tag.match(/\bsrc="([^"]+)"/i)?.[1];
  if (!src) return null;
  const alt = tag.match(/\balt="([^"]*)"/i)?.[1] ?? "";
  return { src: src.replace(/&amp;/g, "&"), alt };
}

/**
 * Meta description: the admin's own if set, otherwise the opening of the
 * body — skipping a heading that just repeats the title, and cut on a word.
 */
export function articleDescription(article: ArticleLike): string {
  if (article.metaDescription?.trim()) return article.metaDescription.trim();

  // Drop leading headings: they tend to repeat the title rather than describe.
  const body = article.content.replace(/^(\s*(<p>(&nbsp;|\s)*<\/p>|<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>))+/i, "");
  return truncate(htmlToText(body), 158);
}

/** Short teaser for article cards. */
export function articleExcerpt(article: ArticleLike, max = 150): string {
  return truncate(articleDescription(article), max);
}

/**
 * Points a translation's site links at its own language: an admin writing
 * the Russian version can paste "/tours/kazbegi…" and readers land on
 * "/ru/tours/kazbegi…". English articles are left as written.
 */
export function localizeHtmlLinks(html: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE) return html;
  return html.replace(/\bhref="(\/[^"]*)"/gi, (_, path: string) => `href="${localizePath(path, locale)}"`);
}

/**
 * Tidies editor HTML for the public page:
 *  - the page title is the only <h1>, so any in the body become <h2>;
 *  - empty `&nbsp;` paragraphs the editor leaves behind are removed;
 *  - images load lazily and decode off the main thread.
 */
export function prepareArticleHtml(html: string): string {
  return html
    .replace(/<h1(\s[^>]*)?>/gi, "<h2$1>")
    .replace(/<\/h1>/gi, "</h2>")
    .replace(/<p>(\s|&nbsp;)*<\/p>/gi, "")
    .replace(/<img\b(?![^>]*\bloading=)/gi, '<img loading="lazy" decoding="async"');
}

const OWN_IMAGE_HOSTS = [
  "https://rbucnusnulj41l89.public.blob.vercel-storage.com/",
  "https://www.geowonder.tours/",
];

/** Images we host ourselves — the only ones next/image is allowed to optimise. */
export function isOwnImage(src: string): boolean {
  return src.startsWith("/") || OWN_IMAGE_HOSTS.some((host) => src.startsWith(host));
}
