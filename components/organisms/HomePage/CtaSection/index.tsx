"use client";

import styles from "./CtaSection.module.scss";
import Heading from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import Button from "@/components/atoms/Button";
import Image from "next/image";
import { motion } from "framer-motion";
import { useAppContext } from "@/lib/AppContext";
import { whatsappLink } from "@/lib/settings";
import { localizePath, type Locale } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import type { HomeMessages } from "@/lib/i18n/messages";

const CtaSection = ({ t, locale }: { t: HomeMessages["cta"]; locale: Locale }) => {
  const { contactPhone } = useAppContext();
  const { t: common } = useI18n();

  return (
    <section className={styles.section}>
      <Image
        src="/geowonder-round.png"
        alt=""
        aria-hidden="true"
        width={420}
        height={420}
        className={styles.watermark}
      />
      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        viewport={{ once: true }}
      >
        <div className={styles.accentLine} />
        <span className={styles.eyebrow}>{t.eyebrow}</span>
        <Heading level={2}>{t.title}</Heading>
        <Paragraph>{t.text}</Paragraph>
        <div className={styles.actions}>
          <Button as="a" href={localizePath("/contact", locale)} variant="primary">
            {t.primary}
          </Button>
          {contactPhone && (
            <a
              href={whatsappLink(contactPhone, common.contact.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.softLink}
              data-track="home_closing_cta"
            >
              {t.whatsapp}
            </a>
          )}
        </div>
      </motion.div>
    </section>
  );
};

export default CtaSection;
