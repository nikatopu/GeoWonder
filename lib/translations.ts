import type { TranslationState } from "@/components/organisms/Admin/TranslationTabs";

/**
 * Where an article's translation stands: missing, up to date, or older than
 * the English (the original was saved again after the translation was).
 * Tours skip the "older" check: reordering them touches every tour's
 * updatedAt, which would flag every translation at once.
 */
export function articleTranslationState(
  article: { updatedAt: Date },
  translation: { updatedAt: Date } | undefined | null
): TranslationState {
  if (!translation) return "missing";
  // A minute's grace: saving both in one sitting is not "edited since".
  return article.updatedAt.getTime() - translation.updatedAt.getTime() > 60_000
    ? "outdated"
    : "translated";
}
