import { LOCALE_INFO, type Locale } from "./config";

/** Fills `{name}` placeholders: fmt("Page {page}", { page: 2 }) → "Page 2". */
export function fmt(template: string, values: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}

/** CLDR plural forms of one message, e.g. { one: "{n} year", other: "{n} years" }. */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

/** Picks the plural form a number needs in a language, then fills it. */
export function plural(
  locale: Locale,
  count: number,
  forms: PluralForms,
  values: Record<string, string | number> = {}
): string {
  const category = new Intl.PluralRules(LOCALE_INFO[locale].intl).select(count);
  return fmt(forms[category] ?? forms.other, values);
}

/**
 * "18 December 2026" in the page's language. Call it on the server only and
 * pass the text to client components: browsers do not all carry every
 * language's date names (Chrome has none for Georgian and falls back to
 * English), so a date formatted again in the browser can differ from the
 * server's and break hydration. In UTC, so the day never depends on where
 * the code runs.
 */
export function formatDate(date: Date | string, locale: Locale): string {
  return new Date(date).toLocaleDateString(LOCALE_INFO[locale].intl, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
