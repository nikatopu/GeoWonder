"use client";

import React, { useState, useEffect, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { EmblaCarouselType, EmblaOptionsType } from "embla-carousel";
import Image from "next/image";
import styles from "./ImageCarousel.module.scss";
import { LOCALE_INFO, fmt } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";

type Slide = {
  url: string;
  title: string;
  description: string;
};

type PropType = {
  slides: Slide[];
  options?: EmblaOptionsType;
};

type ArrowProps = { enabled: boolean; onClick: () => void; label: string };

const PrevButton = ({ enabled, onClick, label }: ArrowProps) => (
  <button
    className={`${styles.emblaButton} ${styles.emblaButtonPrev}`}
    onClick={onClick}
    disabled={!enabled}
    aria-label={label}
  >
    <FontAwesomeIcon icon={faChevronLeft} className={styles.directional} />
  </button>
);

const NextButton = ({ enabled, onClick, label }: ArrowProps) => (
  <button
    className={`${styles.emblaButton} ${styles.emblaButtonNext}`}
    onClick={onClick}
    disabled={!enabled}
    aria-label={label}
  >
    <FontAwesomeIcon icon={faChevronRight} className={styles.directional} />
  </button>
);

const Dots = ({
  items,
  selectedIndex,
  onClick,
  label,
}: {
  items: unknown[];
  selectedIndex: number;
  onClick: (index: number) => void;
  /** "Go to image {number}" in the page's language. */
  label: string;
}) => (
  <div className={styles.emblaDots}>
    {items.map((_, index) => (
      <button
        key={index}
        className={`${styles.emblaDot} ${
          index === selectedIndex ? styles["emblaDot--selected"] : ""
        }`}
        type="button"
        aria-label={fmt(label, { number: index + 1 })}
        aria-current={index === selectedIndex ? "true" : undefined}
        onClick={() => onClick(index)}
      />
    ))}
  </div>
);
// --- End Helper Components ---

const ImageCarousel = (props: PropType) => {
  const { slides, options } = props;
  const { locale, t } = useI18n();
  // Right-to-left pages scroll the other way, as their readers expect.
  const [emblaRef, emblaApi] = useEmblaCarousel({ direction: LOCALE_INFO[locale].dir, ...options });
  const [prevBtnEnabled, setPrevBtnEnabled] = useState(false);
  const [nextBtnEnabled, setNextBtnEnabled] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(
    () => emblaApi && emblaApi.scrollPrev(),
    [emblaApi]
  );
  const scrollNext = useCallback(
    () => emblaApi && emblaApi.scrollNext(),
    [emblaApi]
  );
  const scrollTo = useCallback(
    (index: number) => emblaApi && emblaApi.scrollTo(index),
    [emblaApi]
  );

  const onSelect = useCallback((emblaApi: EmblaCarouselType) => {
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setPrevBtnEnabled(emblaApi.canScrollPrev());
    setNextBtnEnabled(emblaApi.canScrollNext());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect(emblaApi);
    emblaApi.on("reInit", onSelect);
    emblaApi.on("select", onSelect);
  }, [emblaApi, onSelect]);

  return (
    <div className={styles.embla}>
      <div className={styles.emblaViewport} ref={emblaRef}>
        <div className={styles.emblaContainer}>
          {slides.map((slide, index) => (
            <div className={styles.emblaSlide} key={index}>
              <Image
                src={slide.url}
                alt={slide.title}
                fill
                style={{ objectFit: "cover" }}
              />
              <div className={styles.slideInfo}>
                <h2 className={styles.slideTitle}>{slide.title}</h2>
                <p className={styles.slideDescription}>{slide.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <PrevButton onClick={scrollPrev} enabled={prevBtnEnabled} label={t.carousel.previous} />
      <NextButton onClick={scrollNext} enabled={nextBtnEnabled} label={t.carousel.next} />
      <Dots
        items={slides}
        selectedIndex={selectedIndex}
        onClick={scrollTo}
        label={t.carousel.goTo}
      />
    </div>
  );
};

export default ImageCarousel;
