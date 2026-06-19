"use client";

import { useAppContext } from "@/lib/AppContext";
import Button from "@/components/atoms/Button";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import styles from "@/app/contact/Contact.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPhone, faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";

type ContactFormProps = {
  tourName?: string;
};

export default function ContactForm({ tourName }: ContactFormProps) {
  const { contactEmail, contactPhone } = useAppContext();
  const phoneNumber = contactPhone.replace(/\s/g, "");

  const whatsappMessage = tourName
    ? `Hello! I'm interested in the "${tourName}" tour.`
    : "Hello! I'm interested in learning more about your tours.";

  const mailtoSubject = tourName
    ? `Inquiry about the "${tourName}" tour`
    : "Inquiry about GeoWonder Tours";

  return (
    <>
      {tourName && (
        <Title level={2} className={styles.personalizedTitle}>
          Inquiring about the &ldquo;{tourName}&rdquo; tour?
        </Title>
      )}
      <Paragraph className={styles.intro}>
        We&apos;re excited to help you plan your Georgian adventure. Choose your
        preferred way to connect below.
      </Paragraph>

      <div className={styles.actionButtons}>
        <Button
          as="a"
          href={`https://wa.me/${phoneNumber}?text=${encodeURIComponent(
            whatsappMessage
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          variant="primary"
          icon={<FontAwesomeIcon icon={faWhatsapp} />}
        >
          Message on WhatsApp
        </Button>
        <Button
          as="a"
          href={`tel:${phoneNumber}`}
          variant="secondary"
          icon={<FontAwesomeIcon icon={faPhone} />}
        >
          Call Us Directly
        </Button>
        <Button
          as="a"
          href={`mailto:${contactEmail}?subject=${encodeURIComponent(
            mailtoSubject
          )}`}
          variant="secondary"
          icon={<FontAwesomeIcon icon={faEnvelope} />}
        >
          Send an Email
        </Button>
      </div>
    </>
  );
}
