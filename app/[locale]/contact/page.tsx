import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPhone } from "@fortawesome/free-solid-svg-icons";
import Title from "@/components/atoms/Title";
import { getSettings, telLink } from "@/lib/settings";
import FAQ from "@/components/organisms/FAQ";
import { isLocale } from "@/lib/i18n";
import { getMessages } from "@/lib/i18n/messages";
import { EnquiryContactForm, EnquiryImage, EnquiryWhatsappLink } from "./TourEnquiry";
import styles from "./Contact.module.scss";

// Prerendered: the ?tour= and ?image= a tour page's enquiry link adds are
// read in the browser by ./TourEnquiry.tsx, not here.
export const revalidate = 86400;

const DEFAULT_IMAGE =
  "https://rbucnusnulj41l89.public.blob.vercel-storage.com/WhatsApp%20Image%202025-07-27%20at%2016.35.27.jpeg";

type ContactPageProps = {
  params: Promise<{ locale: string }>;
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

export default async function ContactPage({ params }: ContactPageProps) {
  const [{ locale }, settings] = await Promise.all([params, getSettings()]);
  if (!isLocale(locale)) notFound();
  const { pages, faqs } = getMessages(locale);
  const t = pages.contact;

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
              <EnquiryWhatsappLink
                phone={settings.contactPhone}
                t={{
                  whatsappMessage: t.whatsappMessage,
                  whatsappMessageTour: t.whatsappMessageTour,
                  whatsappCta: t.whatsappCta,
                }}
              />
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
          <EnquiryContactForm t={t.form} />
        </div>
        <div className={styles.visualPanel}>
          <EnquiryImage
            defaultImage={DEFAULT_IMAGE}
            t={{ imageAlt: t.imageAlt, imageAltTour: t.imageAltTour }}
          />
        </div>
      </div>
      <FAQ faqs={faqs.contact} eyebrow={t.faqEyebrow} heading={t.faqHeading} />
    </div>
  );
}
