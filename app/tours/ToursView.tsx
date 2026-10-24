"use client";

import { useState, useEffect, useMemo } from "react";
import Heading from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import Button from "@/components/atoms/Button";
import TourCard from "@/components/organisms/TourCard";
import TourCardSkeleton from "@/components/organisms/TourCard/TourCardSkeleton";
import SearchBar from "@/components/organisms/SearchBar";
import Pagination from "@/components/organisms/Pagination";
import { searchAndRank } from "@/lib/search";
import styles from "./Tours.module.scss";
import type { Tour, TourImage } from "@prisma/client";
import { AnimatePresence, motion } from "framer-motion";

export type TourWithGallery = Tour & {
  galleryImages: TourImage[];
};

type ToursViewProps = {
  initialTours?: TourWithGallery[];
};

// Large enough that every tour is linked from /tours in the server HTML;
// pagination only appears once the catalogue outgrows it.
const PAGE_SIZE = 24;

export default function ToursView({ initialTours }: ToursViewProps) {
  const [tours, setTours] = useState<TourWithGallery[]>(initialTours ?? []);
  const [isLoading, setIsLoading] = useState(!initialTours);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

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

  const results = useMemo(
    () =>
      searchAndRank(tours, query, [
        (tour) => tour.title,
        (tour) => tour.shortDescription,
        (tour) => tour.longDescription,
      ]),
    [tours, query],
  );

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleTours = results.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  function handlePageChange(newPage: number) {
    setPage(newPage);
    const tourGrid = document.getElementById("tour-grid");
    if (tourGrid) {
      tourGrid.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <AnimatePresence>
      <motion.div className={styles.pageContainer} key={"page"}>
        <div className={styles.pageHeader}>
          <span className={styles.eyebrow}>Our Tours</span>
          <Heading level={1} className={styles.title}>
            Private Tours in Georgia
          </Heading>
          <Paragraph className={styles.intro}>
            Every journey below is a starting point, not a fixed package. We
            shape each one around your dates, your pace and the people
            travelling with you, with guides in English, Russian and Georgian —
            tell us what appeals and we will build it properly.
          </Paragraph>
          <div className={styles.accentLine} />
        </div>

        {!isLoading && (
          <div className={styles.toolbar}>
            <SearchBar
              value={query}
              onChange={handleQueryChange}
              placeholder="Search tours..."
            />
          </div>
        )}

        {!isLoading && results.length === 0 && (
          <Paragraph className={styles.noTours}>
            {query ? `No tours found for "${query}".` : "No tours found."}
          </Paragraph>
        )}

        <div className={styles.grid} id="tour-grid">
          <AnimatePresence>
            {isLoading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <TourCardSkeleton key={index} />
                ))
              : visibleTours.map((tour, index) => (
                  <TourCard key={tour.id} tour={tour} delay={0.15 * index} />
                ))}
          </AnimatePresence>
        </div>

        {!isLoading && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            className={styles.pagination}
          />
        )}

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
    </AnimatePresence>
  );
}
