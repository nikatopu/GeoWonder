import type { Faq } from "@/lib/faqs";
import Title from "@/components/atoms/Title";
import styles from "./FAQ.module.scss";

type FAQProps = {
  faqs: Faq[];
  heading?: string;
  eyebrow?: string;
  /**
   * Emit FAQPage structured data alongside the markup. Google only honours one
   * FAQPage block per URL, so pass false on any page already rendering another.
   */
  includeSchema?: boolean;
  /** "dark" inverts the palette for use against the deep green background. */
  variant?: "light" | "dark";
  className?: string;
};

/**
 * Server component — the questions are in the initial HTML, so they are
 * crawlable and readable before any JavaScript runs. Open/close is handled by
 * native <details>, which keeps it accessible and free.
 */
export default function FAQ({
  faqs,
  heading = "Frequently Asked Questions",
  eyebrow = "Good to Know",
  includeSchema = true,
  variant = "light",
  className = "",
}: FAQProps) {
  if (faqs.length === 0) return null;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <section
      className={`${styles.section} ${
        variant === "dark" ? styles.onDark : ""
      } ${className}`}
    >
      {includeSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <div className={styles.inner}>
        <div className={styles.header}>
          <span className={styles.eyebrow}>{eyebrow}</span>
          <Title level={2} className={styles.heading}>
            {heading}
          </Title>
          <div className={styles.accentLine} />
        </div>

        <div className={styles.list}>
          {faqs.map((faq) => (
            <details key={faq.question} className={styles.item}>
              <summary className={styles.question}>
                <span>{faq.question}</span>
                <span className={styles.marker} aria-hidden="true" />
              </summary>
              <div className={styles.answer}>
                <p>{faq.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
