"use client";

import React from "react";
import { motion } from "framer-motion";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./Testimonials.module.scss";

interface Testimonial {
  name: string;
  rating: number;
  text: string;
  location?: string;
}

// TODO: Add your real customer testimonials here
// Copy actual reviews from your Google Business Profile once you have them
const testimonials: Testimonial[] = [
  // Example format (delete when adding real testimonials):
  // {
  //   name: "John Smith",
  //   rating: 5,
  //   text: "Amazing experience exploring Georgia! The guides were knowledgeable and the landscapes were breathtaking.",
  //   location: "United States"
  // },
];

export default function Testimonials() {
  // Don't render if no testimonials added yet
  if (testimonials.length === 0) {
    return null;
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <FontAwesomeIcon
        key={i}
        icon={faStar}
        className={i < rating ? styles.starFilled : styles.starEmpty}
      />
    ));
  };

  return (
    <section className={styles.testimonialsSection}>
      <div className={styles.container}>
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <Title level={2}>What Our Travelers Say</Title>
          <Paragraph>
            Real experiences from travelers who explored Georgia with GeoWonder
          </Paragraph>
        </motion.div>

        <div className={styles.testimonialsGrid}>
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              className={styles.testimonialCard}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <div className={styles.rating}>{renderStars(testimonial.rating)}</div>
              <Paragraph className={styles.testimonialText}>
                "{testimonial.text}"
              </Paragraph>
              <div className={styles.author}>
                <span className={styles.authorName}>{testimonial.name}</span>
                {testimonial.location && (
                  <span className={styles.location}>{testimonial.location}</span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
