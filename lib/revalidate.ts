import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { BASE_URL } from "@/lib/seo";

/**
 * IndexNow lets Bing (which also feeds ChatGPT search), Yandex and others
 * recrawl a URL the moment it changes. The key is public by design — it is
 * served from /<key>.txt to prove we own the domain.
 */
const INDEXNOW_KEY = "35b1ddadadc140b005749d3c5cffc8d2";

/**
 * Call after any admin write. Tours, articles and settings all appear on
 * many pages (listings, landing pages, footer, sitemap), so the whole site is
 * revalidated — it is small, and stale pages cost more than rebuilds.
 *
 * `changedPaths` are the public URLs whose content changed, e.g.
 * ["/tours/kazbegi-day-tour-from-tbilisi"]; they are sent to IndexNow.
 */
export function refreshSite(changedPaths: string[] = []) {
  revalidatePath("/", "layout");

  if (process.env.VERCEL_ENV !== "production" || changedPaths.length === 0) return;

  const urlList = [...new Set(changedPaths)].map((path) => `${BASE_URL}${path}`);

  // After the response is sent, so a slow or failed ping never delays the admin.
  after(async () => {
    try {
      await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({
          host: new URL(BASE_URL).host,
          key: INDEXNOW_KEY,
          keyLocation: `${BASE_URL}/${INDEXNOW_KEY}.txt`,
          urlList,
        }),
      });
    } catch (error) {
      console.error("IndexNow ping failed:", error);
    }
  });
}
