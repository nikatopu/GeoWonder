/**
 * Russian-language pages live under /ru. English stays at the root with no
 * prefix, so no existing URL changes.
 *
 * The root layout is shared, so <html lang> is "en" in the server HTML. Russian
 * pages mark their own content (and the header and footer) with lang="ru", and
 * `HtmlLang` corrects the <html> element in the browser. Search engines detect
 * language from the visible text and the hreflang links built from
 * `TRANSLATIONS`, not from the lang attribute.
 */

export type Locale = "en" | "ru";

export const RU_HOME = "/ru";

/** English page ↔ its Russian counterpart. Feeds hreflang, the sitemap and the language switch. */
export const TRANSLATIONS: { en: string; ru: string }[] = [
  { en: "/", ru: RU_HOME },
  { en: "/private-tour-guide-tbilisi", ru: "/ru/gid-v-tbilisi" },
  { en: "/private-driver-georgia", ru: "/ru/voditel-v-gruzii" },
  { en: "/tbilisi-airport-transfer", ru: "/ru/transfer-aeroport-tbilisi" },
  { en: "/day-trips-from-tbilisi", ru: "/ru/ekskursii-iz-tbilisi" },
];

export function localeFromPath(pathname: string | null | undefined): Locale {
  if (!pathname) return "en";
  return pathname === RU_HOME || pathname.startsWith(`${RU_HOME}/`) ? "ru" : "en";
}

/** The English/Russian pair a path belongs to, if it has one. */
export function translationPair(path: string): { en: string; ru: string } | null {
  return TRANSLATIONS.find((pair) => pair.en === path || pair.ru === path) ?? null;
}

/**
 * Where the language switch should go: the same page in the other language
 * when it exists, otherwise that language's home page.
 */
export function switchLanguageHref(pathname: string): string {
  const locale = localeFromPath(pathname);
  const pair = translationPair(pathname);
  if (locale === "ru") return pair?.en ?? "/";
  return pair?.ru ?? RU_HOME;
}

/** Interface text shared by the header, footer, sticky bar and landing pages. */
export const UI = {
  en: {
    home: "/",
    homeLabel: "Home",
    nav: [
      { href: "/", label: "Home" },
      { href: "/tours", label: "Tours" },
      { href: "/gallery", label: "Gallery" },
      { href: "/articles", label: "Articles" },
      { href: "/contact", label: "Contact" },
    ],
    switchLabel: "RU",
    switchTitle: "Русская версия сайта",
    switchLang: "ru",
    whatsappMessage: "Hello! I'd like to ask about a tour in Georgia.",
    whatsappCta: "Message Us on WhatsApp",
    mobileWhatsappCta: "Message us on WhatsApp",
    stickyWhatsapp: "WhatsApp Us",
    stickyCall: "Call",
    callAria: (phone: string) => `Call GeoWonder on ${phone}`,
    toursEyebrow: "Tours",
    faqHeading: "Frequently Asked Questions",
    faqEyebrow: "Good to Know",
    footerTagline:
      "Private, fully customizable tours across Georgia — with guides in English, Russian and Georgian. We answer on WhatsApp 24/7.",
    rights: "All rights reserved.",
    privacy: "Privacy & Cookies",
    cookiePreferences: "Cookie Preferences",
    reviewCta: "Review us on Google",
    menuToggle: "Toggle menu",
    menuClose: "Close menu",
  },
  ru: {
    home: RU_HOME,
    homeLabel: "Главная",
    nav: [
      { href: RU_HOME, label: "Главная" },
      { href: "/ru/gid-v-tbilisi", label: "Гид" },
      { href: "/ru/voditel-v-gruzii", label: "Водитель" },
      { href: "/ru/transfer-aeroport-tbilisi", label: "Трансфер" },
      { href: "/ru/ekskursii-iz-tbilisi", label: "Экскурсии" },
    ],
    switchLabel: "EN",
    switchTitle: "English version",
    switchLang: "en",
    whatsappMessage: "Здравствуйте! Хочу узнать о туре по Грузии.",
    whatsappCta: "Написать в WhatsApp",
    mobileWhatsappCta: "Написать в WhatsApp",
    stickyWhatsapp: "WhatsApp",
    stickyCall: "Позвонить",
    callAria: (phone: string) => `Позвонить в GeoWonder: ${phone}`,
    toursEyebrow: "Туры",
    faqHeading: "Частые вопросы",
    faqEyebrow: "Полезно знать",
    footerTagline:
      "Индивидуальные туры по Грузии, которые мы планируем под вас, — с гидами на русском, английском и грузинском. Отвечаем в WhatsApp круглосуточно.",
    rights: "Все права защищены.",
    privacy: "Конфиденциальность (англ.)",
    cookiePreferences: "Настройки cookie",
    reviewCta: "Оставить отзыв в Google",
    menuToggle: "Открыть меню",
    menuClose: "Закрыть меню",
  },
} as const;
