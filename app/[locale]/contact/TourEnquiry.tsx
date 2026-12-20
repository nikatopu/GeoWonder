"use client";

import { Suspense } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import ContactForm from "@/components/organisms/ContactForm";
import { whatsappLink } from "@/lib/settings";
import { fmt } from "@/lib/i18n";
import type { PagesMessages } from "@/lib/i18n/messages";
import styles from "./Contact.module.scss";

/**
 * The parts of the contact page that follow a tour page's "enquire" link,
 * /contact?tour=<title>&image=<photo>. The page is prerendered, so these
 * read the query in the browser. Each sits in a Suspense boundary whose
 * fallback is its plain version, which is what the prerendered HTML holds:
 * exactly what /contact without a tour has always shown.
 */

type Enquiry = { tourName?: string; tourImage?: string };

function EnquiryReader({ children }: { children: (enquiry: Enquiry) => React.ReactNode }) {
  const params = useSearchParams();
  return children({
    tourName: params.get("tour") ?? undefined,
    tourImage: params.get("image") || undefined,
  });
}

function WithEnquiry({ children }: { children: (enquiry: Enquiry) => React.ReactNode }) {
  return (
    <Suspense fallback={children({})}>
      <EnquiryReader>{children}</EnquiryReader>
    </Suspense>
  );
}

type ContactMessages = PagesMessages["contact"];

export function EnquiryWhatsappLink({
  phone,
  t,
}: {
  phone: string;
  t: Pick<ContactMessages, "whatsappMessage" | "whatsappMessageTour" | "whatsappCta">;
}) {
  return (
    <WithEnquiry>
      {({ tourName }) => (
        <a
          href={whatsappLink(
            phone,
            tourName ? fmt(t.whatsappMessageTour, { tour: tourName }) : t.whatsappMessage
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
      )}
    </WithEnquiry>
  );
}

export function EnquiryContactForm({ t }: { t: ContactMessages["form"] }) {
  return <WithEnquiry>{({ tourName }) => <ContactForm tourName={tourName} t={t} />}</WithEnquiry>;
}

export function EnquiryImage({
  defaultImage,
  t,
}: {
  defaultImage: string;
  t: Pick<ContactMessages, "imageAlt" | "imageAltTour">;
}) {
  return (
    <WithEnquiry>
      {({ tourName, tourImage }) => (
        <Image
          src={tourImage || defaultImage}
          alt={tourName ? fmt(t.imageAltTour, { tour: tourName }) : t.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          style={{ objectFit: "cover" }}
        />
      )}
    </WithEnquiry>
  );
}
