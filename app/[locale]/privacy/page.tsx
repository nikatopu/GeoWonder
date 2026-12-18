import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import Title from "@/components/atoms/Title";
import Markdown from "@/components/atoms/Markdown";
import CookiePreferencesButton from "@/components/organisms/CookieBanner/CookiePreferencesButton";
import { isLocale } from "@/lib/i18n";
import { getMessages } from "@/lib/i18n/messages";
import styles from "./Privacy.module.scss";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { pages, common } = getMessages(locale);
  return buildMetadata({
    title: pages.privacy.meta.title,
    description: pages.privacy.meta.description,
    path: "/privacy",
    locale,
    defaultImageAlt: common.meta.ogImageAlt,
  });
}

export default async function PrivacyPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale).pages.privacy;

  return (
    <div className={styles.pageContainer}>
      <article className={styles.content}>
        <span className={styles.eyebrow}>{t.eyebrow}</span>
        <Title level={1} className={styles.title}>
          {t.title}
        </Title>
        <div className={styles.divider} />

        <p className={styles.lead}>{t.lead}</p>

        <section className={styles.section}>
          <Title level={2}>{t.cookies.heading}</Title>
          <p>{t.cookies.intro}</p>

          <h3 className={styles.subheading}>{t.cookies.necessaryHeading}</h3>
          <p>{t.cookies.necessaryText}</p>
          <p>
            <Markdown locale={locale} inline>
              {t.cookies.languageText}
            </Markdown>
          </p>

          <h3 className={styles.subheading}>{t.cookies.analyticsHeading}</h3>
          <p>{t.cookies.analyticsIntro}</p>
          <ul className={styles.list}>
            {t.cookies.analyticsItems.map((item) => (
              <li key={item}>
                <Markdown locale={locale} inline>
                  {item}
                </Markdown>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <Title level={2}>{t.anonymous.heading}</Title>
          <Markdown locale={locale}>{t.anonymous.text}</Markdown>
        </section>

        <section className={styles.section}>
          <Title level={2}>{t.information.heading}</Title>
          {t.information.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>

        <section className={styles.section}>
          <Title level={2}>{t.changing.heading}</Title>
          <p>{t.changing.text}</p>
          <CookiePreferencesButton className={styles.preferencesButton}>
            {t.changing.button}
          </CookiePreferencesButton>
          <p className={styles.note}>{t.changing.note}</p>
        </section>

        <section className={styles.section}>
          <Title level={2}>{t.rights.heading}</Title>
          <p>{t.rights.text}</p>
        </section>

        <section className={styles.section}>
          <Title level={2}>{t.contact.heading}</Title>
          <Markdown locale={locale}>{t.contact.text}</Markdown>
        </section>
      </article>
    </div>
  );
}
