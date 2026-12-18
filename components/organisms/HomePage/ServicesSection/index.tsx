"use client";

import styles from "./ServicesSection.module.scss";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCar,
  faHotel,
  faPlaneDeparture,
} from "@fortawesome/free-solid-svg-icons";
import { motion } from "framer-motion";
import type { HomeMessages } from "@/lib/i18n/messages";

/** Icons in the order of the services in messages/<locale>/home.json. */
const ICONS = [faCar, faPlaneDeparture, faHotel];

const cardVariants = {
  hidden: { opacity: 0, y: 50 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

export default function ServicesSection({ t }: { t: HomeMessages["services"] }) {
  const services = t.items.map((item, index) => ({
    ...item,
    number: String(index + 1).padStart(2, "0"),
    icon: ICONS[index % ICONS.length],
  }));

  return (
    <motion.section
      className={styles.section}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
    >
      <div className={styles.content}>
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true }}
        >
          <span className={styles.eyebrow}>{t.eyebrow}</span>
          <Title level={2}>{t.title}</Title>
          <Paragraph>{t.text}</Paragraph>
        </motion.div>

        <motion.div
          className={styles.grid}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          transition={{ staggerChildren: 0.15 }}
        >
          {services.map((service) => (
            <motion.div
              key={service.number}
              className={styles.card}
              variants={cardVariants}
            >
              <div className={styles.cardTop}>
                <span className={styles.number}>{service.number}</span>
                <FontAwesomeIcon icon={service.icon} className={styles.icon} />
              </div>
              <Title level={3}>{service.title}</Title>
              <Paragraph>{service.description}</Paragraph>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
}
