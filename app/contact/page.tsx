import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPhone } from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import Title from "@/components/atoms/Title";
import { getSettings, telLink, whatsappLink } from "@/lib/settings";
import ContactForm from "@/components/organisms/ContactForm";
import FAQ from "@/components/organisms/FAQ";
import { contactFaqs } from "@/lib/faqs";
import styles from "./Contact.module.scss";

type ContactPageProps = {
  searchParams: Promise<{ tour?: string; image?: string }>;
};

export const metadata: Metadata = buildMetadata({
  title: "Contact Us — WhatsApp 24/7",
  description:
    "Plan a private tour in Georgia: message us on WhatsApp 24/7, call or email. Guides in English, Russian and Georgian. Quotes are free with no obligation.",
  path: "/contact",
});

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const [resolvedSearchParams, settings] = await Promise.all([
    searchParams,
    getSettings(),
  ]);
  const tourName = resolvedSearchParams?.tour;
  const tourImage =
    resolvedSearchParams?.image ||
    "https://rbucnusnulj41l89.public.blob.vercel-storage.com/WhatsApp%20Image%202025-07-27%20at%2016.35.27.jpeg";

  return (
    <div className={styles.pageContainer}>
      <div className={styles.layout}>
        <div className={styles.infoPanel}>
          <span className={styles.eyebrow}>Get In Touch</span>
          <Title level={1} className={styles.title}>
            Let&apos;s Plan Your Journey
          </Title>
          <div className={styles.divider} />
          {/* The fastest routes first; the form below is for those who prefer it. */}
          <div className={styles.quickContact}>
            <p className={styles.quickContactText}>
              We answer on WhatsApp 24/7 — in English, Russian or Georgian.
            </p>
            <div className={styles.quickContactActions}>
              <a
                href={whatsappLink(
                  settings.contactPhone,
                  tourName
                    ? `Hello! I'd like to ask about the "${tourName}" tour.`
                    : "Hello! I'd like to ask about a tour in Georgia."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.quickWhatsapp}
                data-track="contact_page_top"
                data-track-tour={tourName}
              >
                <FontAwesomeIcon icon={faWhatsapp} />
                Message Us on WhatsApp
              </a>
              <a
                href={telLink(settings.contactPhone)}
                className={styles.quickCall}
                data-track="contact_page_top"
              >
                <FontAwesomeIcon icon={faPhone} />
                {settings.contactPhone}
              </a>
            </div>
          </div>
          <ContactForm tourName={tourName} />
        </div>
        <div className={styles.visualPanel}>
          <Image
            src={tourImage}
            alt={tourName ? `${tourName} — private tour in Georgia` : "Travellers on a private tour in Georgia"}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            style={{ objectFit: "cover" }}
          />
        </div>
      </div>
      <FAQ
        faqs={contactFaqs}
        eyebrow="Before You Write"
        heading="Questions people usually have"
      />
    </div>
  );
}
