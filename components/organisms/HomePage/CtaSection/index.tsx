"use client";

import styles from "./CtaSection.module.scss";
import Heading from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import Button from "@/components/atoms/Button";
import Image from "next/image";
import { motion } from "framer-motion";
import { useAppContext } from "@/lib/AppContext";
import { whatsappLink } from "@/lib/settings";

const CtaSection = () => {
  const { contactPhone } = useAppContext();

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
        <span className={styles.eyebrow}>Let&apos;s Plan It Together</span>
        <Heading level={2}>Tell Us Where You Want to Go</Heading>
        <Paragraph>
          No pressure, no obligation — just a real reply from someone who
          knows the roads.
        </Paragraph>
        <div className={styles.actions}>
          <Button as="a" href="/contact" variant="primary">
            Start Planning
          </Button>
          {contactPhone && (
            <a
              href={whatsappLink(
                contactPhone,
                "Hello! I'd like to ask about a tour in Georgia."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.softLink}
              data-track="home_closing_cta"
            >
              or message us on WhatsApp
            </a>
          )}
        </div>
      </motion.div>
    </section>
  );
};

export default CtaSection;
