"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPhone,
  faEnvelope,
  faCheck,
} from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { useAppContext } from "@/lib/AppContext";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import styles from "./ContactForm.module.scss";

/** Used until the settings request resolves, so the form is never dead on arrival. */
const FALLBACK_PHONE = "+995 591 275 008";

const SUBJECTS = [
  "Booking a tour",
  "A custom or private tour",
  "Airport transfer or transport",
  "Accommodation",
  "Group or corporate trip",
  "Something else",
] as const;

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please tell us your name."),
  phone: z
    .string()
    .trim()
    .min(6, "Please enter a phone number we can reach you on.")
    .regex(/^[+\d][\d\s()\-]{5,}$/, "That does not look like a phone number."),
  subject: z.enum(SUBJECTS, "Please choose what this is about."),
  message: z.string().trim().min(10, "A little more detail helps us help you."),
});

type ContactValues = z.infer<typeof contactSchema>;

type ContactFormProps = {
  tourName?: string;
};

export default function ContactForm({ tourName }: ContactFormProps) {
  const { contactEmail, contactPhone } = useAppContext();
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  const businessNumber = (contactPhone || FALLBACK_PHONE).replace(/[^\d]/g, "");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      message: tourName
        ? `Hello! I am interested in the "${tourName}" tour.`
        : "",
    },
  });

  const buildMessage = (values: ContactValues) => {
    const lines = [
      `Hello GeoWonder! My name is ${values.name}.`,
      "",
      `About: ${values.subject}`,
      ...(tourName ? [`Tour: ${tourName}`] : []),
      `My number: ${values.phone}`,
      "",
      values.message,
    ];
    return lines.join("\n");
  };

  const onSubmit = (values: ContactValues) => {
    const url = `https://wa.me/${businessNumber}?text=${encodeURIComponent(
      buildMessage(values),
    )}`;

    setWhatsappUrl(url);

    // Only present once the visitor has consented to analytics.
    window.gtag?.("event", "contact_whatsapp_submit", {
      subject: values.subject,
      tour: tourName ?? "(none)",
    });
    window.gtag?.("event", "generate_lead", {
      lead_type: "contact_form",
      placement: "contact_form",
      tour: tourName,
      page_path: window.location.pathname,
    });

    // Popup blockers can stop window.open when it follows an await, so fall
    // back to navigating this tab — WhatsApp still takes over on mobile.
    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (!opened) window.location.href = url;
  };

  if (whatsappUrl) {
    return (
      <div className={styles.confirmation}>
        <span className={styles.confirmationIcon}>
          <FontAwesomeIcon icon={faCheck} />
        </span>
        <Title level={2} className={styles.confirmationTitle}>
          Your message is ready
        </Title>
        <Paragraph className={styles.confirmationText}>
          WhatsApp should have opened with your message already written. Just
          press send and we&apos;ll reply shortly — usually within a few hours.
        </Paragraph>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.submitButton} ${styles.confirmationButton}`}
          data-track="contact_form_confirmation"
        >
          <FontAwesomeIcon icon={faWhatsapp} />
          Didn&apos;t open? Tap here
        </a>
        <button
          type="button"
          className={styles.resetLink}
          onClick={() => setWhatsappUrl(null)}
        >
          Write another message
        </button>
      </div>
    );
  }

  return (
    <>
      {tourName && (
        <Title level={2} className={styles.personalizedTitle}>
          Inquiring about the &ldquo;{tourName}&rdquo; tour?
        </Title>
      )}
      <Paragraph className={styles.intro}>
        Tell us a little about your trip and we&apos;ll get straight back to you
        on WhatsApp.
      </Paragraph>

      <form
        className={styles.form}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="name" className={styles.label}>
              Your Name
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Jane Doe"
              className={styles.input}
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            {errors.name && (
              <span className={styles.error}>{errors.name.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="phone" className={styles.label}>
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+995 555 123 456"
              className={styles.input}
              aria-invalid={!!errors.phone}
              {...register("phone")}
            />
            {errors.phone && (
              <span className={styles.error}>{errors.phone.message}</span>
            )}
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="subject" className={styles.label}>
            What is this about?
          </label>
          <select
            id="subject"
            className={styles.select}
            defaultValue=""
            aria-invalid={!!errors.subject}
            {...register("subject")}
          >
            <option value="" disabled>
              Choose a topic…
            </option>
            {SUBJECTS.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
          {errors.subject && (
            <span className={styles.error}>{errors.subject.message}</span>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="message" className={styles.label}>
            Your Message
          </label>
          <textarea
            id="message"
            rows={5}
            placeholder="How many travellers, which dates, and anything you would love to see…"
            className={styles.textarea}
            aria-invalid={!!errors.message}
            {...register("message")}
          />
          {errors.message && (
            <span className={styles.error}>{errors.message.message}</span>
          )}
        </div>

        <button
          type="submit"
          className={styles.submitButton}
          disabled={isSubmitting}
        >
          <FontAwesomeIcon icon={faWhatsapp} />
          Send on WhatsApp
        </button>

        <span className={styles.reassurance}>
          Opens WhatsApp with your message ready to send. Prefer to call or
          email? Details are just below.
        </span>
      </form>

      <div className={styles.alternatives}>
        <span className={styles.alternativesLabel}>Or reach us directly</span>
        <div className={styles.alternativeLinks}>
          <a
            href={`tel:+${businessNumber}`}
            className={styles.alternativeLink}
            data-track="contact_form_alternatives"
          >
            <FontAwesomeIcon icon={faPhone} />
            {contactPhone || FALLBACK_PHONE}
          </a>
          {contactEmail && (
            <a
              href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                tourName
                  ? `Inquiry about the "${tourName}" tour`
                  : "Inquiry about GeoWonder Tours",
              )}`}
              className={styles.alternativeLink}
              data-track="contact_form_alternatives"
            >
              <FontAwesomeIcon icon={faEnvelope} />
              {contactEmail}
            </a>
          )}
        </div>
      </div>
    </>
  );
}
