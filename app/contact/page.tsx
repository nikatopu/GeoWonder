import type { Metadata } from "next";
import Image from "next/image";
import Title from "@/components/atoms/Title";
import ContactForm from "@/components/organisms/ContactForm";
import FAQ from "@/components/organisms/FAQ";
import { contactFaqs } from "@/lib/faqs";
import styles from "./Contact.module.scss";

type ContactPageProps = {
  searchParams: Promise<{ tour?: string; image?: string }>;
};

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with GeoWonder to plan your tour. Call us or message us on WhatsApp or Viber.",
  alternates: {
    canonical: "https://www.geowonder.tours/contact",
  },
};

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const resolvedSearchParams = await searchParams;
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
          <ContactForm tourName={tourName} />
        </div>
        <div className={styles.visualPanel}>
          <Image
            src={tourImage}
            alt="Contact Visual"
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
