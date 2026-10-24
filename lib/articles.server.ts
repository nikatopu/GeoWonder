const optionalText = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value.trim() : null;

/**
 * The optional SEO fields from an article form submission, sanitised. Only
 * keys the form actually sent are returned, so older clients cannot wipe them.
 */
export function articleSeoFields(data: Record<string, unknown>) {
  const fields: {
    metaTitle?: string | null;
    metaDescription?: string | null;
    featureImageUrl?: string | null;
    featureImageAlt?: string | null;
  } = {};

  for (const key of [
    "metaTitle",
    "metaDescription",
    "featureImageUrl",
    "featureImageAlt",
  ] as const) {
    if (key in data) fields[key] = optionalText(data[key]);
  }
  return fields;
}
