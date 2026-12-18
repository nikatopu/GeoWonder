import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPhone } from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import Title from "@/components/atoms/Title";
import { getSettings, telLink, whatsappLink } from "@/lib/settings";
import ContactForm from "@/components/organisms/ContactForm";
import FAQ from "@/components/organisms/FAQ";
import { fmt, isLocale } from "@/lib/i18n";
import { getMessages } from "@/lib/i18n/messages";
import styles from "./Contact.module.scss";

type ContactPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tour?: string; image?: string }>;
};

export async function generateMetadata({ params }: ContactPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { pages, common } = getMessages(locale);
  return buildMetadata({
    title: pages.contact.meta.title,
    description: pages.contact.meta.description,
    path: "/contact",
    locale,
    defaultImageAlt: common.meta.ogImageAlt,
  });
}

export default async function ContactPage({ params, searchParams }: ContactPageProps) {
  const [{ locale }, resolvedSearchParams, settings] = await Promise.all([
    params,
    searchParams,
    getSettings(),
  ]);
  if (!isLocale(locale)) notFound();
  const { pages, faqs } = getMessages(locale);
  const t = pages.contact;
  const tourName = resolvedSearchParams?.tour;
  const tourImage =
    resolvedSearchParams?.image ||
    "https://rbucnusnulj41l89.public.blob.vercel-storage.com/WhatsApp%20Image%202025-07-27%20at%2016.35.27.jpeg";

  return (
    <div className={styles.pageContainer}>
      <div className={styles.layout}>
        <div className={styles.infoPanel}>
          <span className={styles.eyebrow}>{t.eyebrow}</span>
          <Title level={1} className={styles.title}>
            {t.title}
          </Title>
          <div className={styles.divider} />
          {/* The fastest routes first; the form below is for those who prefer it. */}
          <div className={styles.quickContact}>
            <p className={styles.quickContactText}>{t.quickText}</p>
            <div className={styles.quickContactActions}>
              <a
                href={whatsappLink(
                  settings.contactPhone,
                  tourName
                    ? fmt(t.whatsappMessageTour, { tour: tourName })
                    : t.whatsappMessage
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.quickWhatsapp}
                data-track="contact_page_top"
                data-track-tour={tourName}
              >
                <FontAwesomeIcon icon={faWhatsapp} />
                {t.whatsappCta}
              </a>
              <a
                href={telLink(settings.contactPhone)}
                className={styles.quickCall}
                data-track="contact_page_top"
                dir="ltr"
              >
                <FontAwesomeIcon icon={faPhone} />
                {settings.contactPhone}
              </a>
            </div>
          </div>
          <ContactForm tourName={tourName} t={t.form} />
        </div>
        <div className={styles.visualPanel}>
          <Image
            src={tourImage}
            alt={tourName ? fmt(t.imageAltTour, { tour: tourName }) : t.imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            style={{ objectFit: "cover" }}
          />
        </div>
      </div>
      <FAQ faqs={faqs.contact} eyebrow={t.faqEyebrow} heading={t.faqHeading} />
    </div>
  );
}
