"use client";

import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGoogle } from "@fortawesome/free-brands-svg-icons";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import styles from "./ReviewCTA.module.scss";
import { GOOGLE_REVIEW_URL } from "@/lib/settings";

interface ReviewCTAProps {
  variant?: "compact" | "full";
  className?: string;
  /** Text of the compact button (the footer passes the page language's). */
  label?: string;
}

export default function ReviewCTA({
  variant = "compact",
  className = "",
  label = "Review us on Google",
}: ReviewCTAProps) {
  const handleClick = () => {
    window.open(GOOGLE_REVIEW_URL, "_blank", "noopener,noreferrer");
  };

  if (variant === "compact") {
    return (
      <button
        onClick={handleClick}
        className={`${styles.compactCta} ${className}`}
        aria-label={label}
      >
        <FontAwesomeIcon icon={faGoogle} className={styles.icon} />
        <span>{label}</span>
        <div className={styles.stars}>
          {[...Array(5)].map((_, i) => (
            <FontAwesomeIcon key={i} icon={faStar} />
          ))}
        </div>
      </button>
    );
  }

  return (
    <div className={`${styles.fullCta} ${className}`}>
      <div className={styles.content}>
        <h3 className={styles.title}>Enjoyed your experience?</h3>
        <p className={styles.subtitle}>
          Share your feedback and help others discover GeoWonder
        </p>
        <button onClick={handleClick} className={styles.button}>
          <FontAwesomeIcon icon={faGoogle} />
          <span>Leave a Google Review</span>
        </button>
      </div>
    </div>
  );
}
