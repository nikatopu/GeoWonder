"use client";

import type React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import { fmt } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import styles from "./Pagination.module.scss";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /**
   * When given, pages render as real links (e.g. "/articles?page=2") so
   * crawlers can reach every page; clicks are still handled client-side.
   */
  hrefForPage?: (page: number) => string;
  className?: string;
};

/**
 * Builds the list of page buttons to show, collapsing distant pages into a
 * single "…" so the control stays readable when there are many pages.
 */
function getPageItems(currentPage: number, totalPages: number) {
  const pages = new Set<number>([1, totalPages, currentPage]);
  for (let offset = 1; offset <= 1; offset++) {
    pages.add(currentPage - offset);
    pages.add(currentPage + offset);
  }

  const sorted = Array.from(pages)
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  const items: Array<number | "ellipsis"> = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) {
      items.push("ellipsis");
    }
    items.push(page);
  });
  return items;
}

type PageControlProps = {
  page: number;
  disabled?: boolean;
  hrefForPage?: (page: number) => string;
  onPageChange: (page: number) => void;
  className: string;
  "aria-label": string;
  "aria-current"?: "page";
  rel?: string;
  children: React.ReactNode;
};

/** A page control: an anchor when `hrefForPage` is set, a button otherwise. */
function PageControl({
  page,
  disabled,
  hrefForPage,
  onPageChange,
  ...rest
}: PageControlProps) {
  if (hrefForPage && !disabled) {
    return (
      <a
        {...rest}
        href={hrefForPage(page)}
        onClick={(event) => {
          event.preventDefault();
          onPageChange(page);
        }}
      />
    );
  }
  return (
    <button
      {...rest}
      type="button"
      disabled={disabled}
      onClick={() => onPageChange(page)}
    />
  );
}

/** Simple page-number pagination — used on the Articles and Tours listing pages. */
const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  hrefForPage,
  className,
}: PaginationProps) => {
  const { t } = useI18n();
  if (totalPages <= 1) return null;

  const pageItems = getPageItems(currentPage, totalPages);

  return (
    <nav
      className={`${styles.pagination} ${className || ""}`}
      aria-label={t.pagination.label}
    >
      <PageControl
        hrefForPage={hrefForPage}
        onPageChange={onPageChange}
        page={currentPage - 1}
        className={styles.navButton}
        disabled={currentPage === 1}
        aria-label={t.pagination.previous}
        rel="prev"
      >
        <FontAwesomeIcon icon={faChevronLeft} className={styles.directional} />
      </PageControl>

      {pageItems.map((item, index) =>
        item === "ellipsis" ? (
          <span key={`ellipsis-${index}`} className={styles.ellipsis}>
            …
          </span>
        ) : (
          <PageControl
            key={item}
            hrefForPage={hrefForPage}
            onPageChange={onPageChange}
            page={item}
            className={`${styles.pageButton} ${
              item === currentPage ? styles.active : ""
            }`}
            aria-current={item === currentPage ? "page" : undefined}
            aria-label={fmt(t.pagination.page, { page: item })}
          >
            {item}
          </PageControl>
        )
      )}

      <PageControl
        hrefForPage={hrefForPage}
        onPageChange={onPageChange}
        page={currentPage + 1}
        className={styles.navButton}
        disabled={currentPage === totalPages}
        aria-label={t.pagination.next}
        rel="next"
      >
        <FontAwesomeIcon icon={faChevronRight} className={styles.directional} />
      </PageControl>
    </nav>
  );
};

export default Pagination;
