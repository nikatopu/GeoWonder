"use client";

import { useState, useMemo } from "react";
import Heading from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import Button from "@/components/atoms/Button";
import TourCard from "@/components/organisms/TourCard";
import SearchBar from "@/components/organisms/SearchBar";
import Pagination from "@/components/organisms/Pagination";
import { searchAndRank } from "@/lib/search";
import { fmt, localizePath } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import type { PagesMessages } from "@/lib/i18n/messages";
import type { TourCardData } from "@/lib/tours";
import styles from "./Tours.module.scss";
import { AnimatePresence, motion } from "framer-motion";

export type SearchableTour = TourCardData & {
  /** The opening of the description, used only for search. */
  searchText: string;
};

type ToursViewProps = {
  tours: SearchableTour[];
  t: PagesMessages["tours"];
};

// Large enough that every tour is linked from /tours in the server HTML;
// pagination only appears once the catalogue outgrows it.
const PAGE_SIZE = 24;

export default function ToursView({ tours, t }: ToursViewProps) {
  const { locale } = useI18n();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const results = useMemo(
    () =>
      searchAndRank(tours, query, [
        (tour) => tour.title,
        (tour) => tour.shortDescription,
        (tour) => tour.searchText,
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
          <span className={styles.eyebrow}>{t.eyebrow}</span>
          <Heading level={1} className={styles.title}>
            {t.title}
          </Heading>
          <Paragraph className={styles.intro}>{t.intro}</Paragraph>
          <div className={styles.accentLine} />
        </div>

        <div className={styles.toolbar}>
          <SearchBar
            value={query}
            onChange={handleQueryChange}
            placeholder={t.searchPlaceholder}
          />
        </div>

        {results.length === 0 && (
          <Paragraph className={styles.noTours}>
            {query ? fmt(t.noResultsFor, { query }) : t.noResults}
          </Paragraph>
        )}

        <div className={styles.grid} id="tour-grid">
          <AnimatePresence>
            {visibleTours.map((tour, index) => (
              <TourCard key={tour.id} tour={tour} delay={0.15 * index} />
            ))}
          </AnimatePresence>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          className={styles.pagination}
        />

        <section className={styles.ctaSection}>
          <span className={styles.eyebrow}>{t.cta.eyebrow}</span>
          <Heading level={2}>{t.cta.title}</Heading>
          <Paragraph>{t.cta.text}</Paragraph>
          <Button as="a" href={localizePath("/contact", locale)}>
            {t.cta.button}
          </Button>
        </section>
      </motion.div>
    </AnimatePresence>
  );
}
