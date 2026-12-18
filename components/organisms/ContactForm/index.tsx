"use client";

import { useMemo, useState } from "react";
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
import { fmt } from "@/lib/i18n";
import type { PagesMessages } from "@/lib/i18n/messages";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import styles from "./ContactForm.module.scss";

/** Used until the settings request resolves, so the form is never dead on arrival. */
const FALLBACK_PHONE = "+995 591 275 008";

/** Topic keys; their labels are in messages/<locale>/pages.json → contact.form.subjects. */
const SUBJECTS = ["booking", "custom", "transfer", "accommodation", "group", "other"] as const;

function contactSchema(errors: PagesMessages["contact"]["form"]["errors"]) {
  return z.object({
    name: z.string().trim().min(2, errors.name),
    phone: z
      .string()
      .trim()
      .min(6, errors.phoneShort)
      .regex(/^[+\d][\d\s()\-]{5,}$/, errors.phoneInvalid),
    subject: z.enum(SUBJECTS, errors.subject),
    message: z.string().trim().min(10, errors.message),
  });
}

type ContactValues = z.infer<ReturnType<typeof contactSchema>>;

type ContactFormProps = {
  tourName?: string;
  t: PagesMessages["contact"]["form"];
};

export default function ContactForm({ tourName, t }: ContactFormProps) {
  const { contactEmail, contactPhone } = useAppContext();
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  const businessNumber = (contactPhone || FALLBACK_PHONE).replace(/[^\d]/g, "");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(useMemo(() => contactSchema(t.errors), [t.errors])),
    defaultValues: {
      message: tourName ? fmt(t.messageDefaultTour, { tour: tourName }) : "",
    },
  });

  // Written in a language the team reads (English for German and Arabic pages).
  const buildMessage = (values: ContactValues) => {
    const template = t.whatsappTemplate;
    const lines = [
      fmt(template.greeting, { name: values.name }),
      "",
      fmt(template.about, { subject: t.whatsappSubjects[values.subject] }),
      ...(tourName ? [fmt(template.tour, { tour: tourName })] : []),
      fmt(template.phone, { phone: values.phone }),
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
          {t.confirmation.title}
        </Title>
        <Paragraph className={styles.confirmationText}>{t.confirmation.text}</Paragraph>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.submitButton} ${styles.confirmationButton}`}
          data-track="contact_form_confirmation"
        >
          <FontAwesomeIcon icon={faWhatsapp} />
          {t.confirmation.retry}
        </a>
        <button
          type="button"
          className={styles.resetLink}
          onClick={() => setWhatsappUrl(null)}
        >
          {t.confirmation.reset}
        </button>
      </div>
    );
  }

  return (
    <>
      {tourName && (
        <Title level={2} className={styles.personalizedTitle}>
          {fmt(t.personalizedTitle, { tour: tourName })}
        </Title>
      )}
      <Paragraph className={styles.intro}>{t.intro}</Paragraph>

      <form
        className={styles.form}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="name" className={styles.label}>
              {t.name}
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder={t.namePlaceholder}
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
              {t.phone}
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder={t.phonePlaceholder}
              dir="ltr"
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
            {t.subject}
          </label>
          <select
            id="subject"
            className={styles.select}
            defaultValue=""
            aria-invalid={!!errors.subject}
            {...register("subject")}
          >
            <option value="" disabled>
              {t.subjectPlaceholder}
            </option>
            {SUBJECTS.map((subject) => (
              <option key={subject} value={subject}>
                {t.subjects[subject]}
              </option>
            ))}
          </select>
          {errors.subject && (
            <span className={styles.error}>{errors.subject.message}</span>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="message" className={styles.label}>
            {t.message}
          </label>
          <textarea
            id="message"
            rows={5}
            placeholder={t.messagePlaceholder}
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
          {t.submit}
        </button>

        <span className={styles.reassurance}>{t.reassurance}</span>
      </form>

      <div className={styles.alternatives}>
        <span className={styles.alternativesLabel}>{t.alternatives}</span>
        <div className={styles.alternativeLinks}>
          <a
            href={`tel:+${businessNumber}`}
            className={styles.alternativeLink}
            dir="ltr"
            data-track="contact_form_alternatives"
          >
            <FontAwesomeIcon icon={faPhone} />
            {contactPhone || FALLBACK_PHONE}
          </a>
          {contactEmail && (
            <a
              href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                tourName ? fmt(t.emailSubjectTour, { tour: tourName }) : t.emailSubject,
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
