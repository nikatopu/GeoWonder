/**
 * FAQ helpers. The shared tour and contact questions themselves live in
 * messages/<locale>/faqs.json, one file per language; tours can carry their
 * own (Tour.faqs and TourTranslation.faqs). Whatever a page shows is also its
 * FAQPage structured data, so keep answers factual and matching the page.
 */

export type Faq = {
  question: string;
  answer: string;
};

/** Reads a tour's own FAQs from its JSON column; null when there are none. */
export function parseFaqs(value: unknown): Faq[] | null {
  if (!Array.isArray(value)) return null;
  const faqs = value.filter(
    (item): item is Faq =>
      typeof item?.question === "string" &&
      typeof item?.answer === "string" &&
      item.question.trim() !== "" &&
      item.answer.trim() !== ""
  );
  return faqs.length > 0 ? faqs : null;
}
