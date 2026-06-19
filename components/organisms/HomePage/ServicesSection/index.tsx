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

const services = [
  {
    number: "01",
    icon: faCar,
    title: "Comfortable Transport",
    description:
      "Sedans, off-road vehicles, minivans, and microbuses adapted for Georgia's roads.",
  },
  {
    number: "02",
    icon: faPlaneDeparture,
    title: "Seamless Transfers",
    description:
      "We arrange all airport and city-to-city transfers for a stress-free journey.",
  },
  {
    number: "03",
    icon: faHotel,
    title: "Perfect Accommodations",
    description:
      "Booking hotels, guesthouses, or apartments that perfectly suit your needs.",
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 50 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

export default function ServicesSection() {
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
          <span className={styles.eyebrow}>Our Services</span>
          <Title level={2}>Everything You Need, All in One Place.</Title>
          <Paragraph>
            We provide everything you need for a seamless and enjoyable trip.
          </Paragraph>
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
