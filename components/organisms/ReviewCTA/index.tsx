"use client";

import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGoogle } from "@fortawesome/free-brands-svg-icons";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import styles from "./ReviewCTA.module.scss";

interface ReviewCTAProps {
  variant?: "compact" | "full";
  className?: string;
}

export default function ReviewCTA({ variant = "compact", className = "" }: ReviewCTAProps) {
  const GOOGLE_REVIEW_URL = "https://g.page/r/Cd6fTVEcZ7w4EAE/review";

  const handleClick = () => {
    window.open(GOOGLE_REVIEW_URL, "_blank", "noopener,noreferrer");
  };

  if (variant === "compact") {
    return (
      <button
        onClick={handleClick}
        className={`${styles.compactCta} ${className}`}
        aria-label="Leave a Google Review"
      >
        <FontAwesomeIcon icon={faGoogle} className={styles.icon} />
        <span>Review us on Google</span>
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
