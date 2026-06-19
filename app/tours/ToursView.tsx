"use client";

import { useState, useEffect } from "react";
import Heading from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import Button from "@/components/atoms/Button";
import TourCard from "@/components/organisms/TourCard";
import TourCardSkeleton from "@/components/organisms/TourCard/TourCardSkeleton";
import styles from "./Tours.module.scss";
import Modal from "@/components/atoms/Modal";
import ImageCarousel from "@/components/organisms/ImageCarousel";
import type { Tour, TourImage } from "@prisma/client";
import { AnimatePresence, motion } from "framer-motion";

export type TourWithGallery = Tour & {
  galleryImages: TourImage[];
};

type ToursViewProps = {
  initialTours?: TourWithGallery[];
};

export default function ToursView({ initialTours }: ToursViewProps) {
  const [tours, setTours] = useState<TourWithGallery[]>(initialTours ?? []);
  const [selectedTour, setSelectedTour] = useState<TourWithGallery | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(!initialTours);

  useEffect(() => {
    if (initialTours) return;
    const fetchTours = async () => {
      try {
        setIsLoading(true);
        const response = await fetch("/api/tours/public");
        if (!response.ok) throw new Error("Failed to fetch tours.");
        const data = await response.json();
        setTours(data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTours();
  }, [initialTours]);

  return (
    <AnimatePresence>
      <motion.div
        className={styles.pageContainer}
        key={"page"}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div className={styles.pageHeader}>
          <span className={styles.eyebrow}>GeoWonder</span>
          <Heading level={1} className={styles.title}>
            Our Tours
          </Heading>
          <Paragraph className={styles.intro}>
            Discover the best of Georgia with our expertly crafted tour packages.
            Each journey is designed to be an unforgettable experience.
          </Paragraph>
          <div className={styles.accentLine} />
        </div>

        <div className={styles.grid}>
          <AnimatePresence>
            {isLoading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <TourCardSkeleton key={index} />
                ))
              : tours.map((tour, index) => (
                  <TourCard
                    key={tour.id}
                    tour={tour}
                    onClick={() => setSelectedTour(tour)}
                    delay={0.15 * index}
                  />
                ))}
          </AnimatePresence>
        </div>

        <section className={styles.ctaSection}>
          <span className={styles.eyebrow}>Custom Experiences</span>
          <Heading level={2}>Looking for something different?</Heading>
          <Paragraph>
            We specialize in creating custom tours tailored to your interests
            and schedule. Contact us today to build your dream Georgian
            adventure.
          </Paragraph>
          <Button as="a" href="/contact">
            Plan a Custom Tour
          </Button>
        </section>
      </motion.div>

      <Modal
        isOpen={!!selectedTour}
        onClose={() => setSelectedTour(null)}
        key={"modal"}
      >
        {selectedTour && (
          <div>
            <ImageCarousel slides={selectedTour.galleryImages} />
            <div style={{ paddingTop: "1.5rem" }}>
              <Heading level={2}>{selectedTour.title}</Heading>
              <Paragraph>{selectedTour.longDescription}</Paragraph>
              <Button
                as="a"
                href={`/contact?tour=${encodeURIComponent(
                  selectedTour.title
                )}&image=${encodeURIComponent(
                  selectedTour.galleryImages[0]?.url
                )}`}
                style={{ marginTop: "1rem" }}
              >
                Inquire About This Tour
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </AnimatePresence>
  );
}
