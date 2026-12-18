"use client";

import { Fragment, useMemo, useState } from "react";
import Paragraph from "@/components/atoms/Paragraph";
import ArticleCard, {
  type ArticleSummary,
} from "@/components/organisms/ArticleCard";
import SearchBar from "@/components/organisms/SearchBar";
import Pagination from "@/components/organisms/Pagination";
import { searchAndRank } from "@/lib/search";
import { ARTICLES_PAGE_SIZE } from "@/lib/articles";
import { fmt, localizePath } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import type { PagesMessages } from "@/lib/i18n/messages";
import styles from "./Articles.module.scss";

export type SearchableArticle = ArticleSummary & {
  /** Plain-text body, used only for search. */
  searchText: string;
};

type ArticlesViewProps = {
  articles: SearchableArticle[];
  /** From `?page=` — the server renders this page so every page is crawlable. */
  initialPage: number;
  t: PagesMessages["articles"];
};

export default function ArticlesView({ articles, initialPage, t }: ArticlesViewProps) {
  const { locale } = useI18n();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(initialPage);
  const listPath = localizePath("/articles", locale);
  const pageHref = (n: number) => (n <= 1 ? listPath : `${listPath}?page=${n}`);

  const results = useMemo(
    () =>
      searchAndRank(articles, query, [
        (article) => article.title,
        (article) => article.searchText,
      ]),
    [articles, query],
  );

  const totalPages = Math.max(1, Math.ceil(results.length / ARTICLES_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleArticles = results.slice(
    (currentPage - 1) * ARTICLES_PAGE_SIZE,
    currentPage * ARTICLES_PAGE_SIZE,
  );
  // Without a search, untranslated articles form one block after the
  // translated ones; a heading marks where it starts.
  const firstInEnglish = query ? -1 : visibleArticles.findIndex((a) => a.inEnglish);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  function handlePageChange(newPage: number) {
    setPage(newPage);
    // Keep the address bar shareable while browsing unfiltered pages.
    if (!query) window.history.replaceState(null, "", pageHref(newPage));
    const articleGrid = document.getElementById("article-grid");
    if (articleGrid) {
      articleGrid.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <>
      <div className={styles.toolbar}>
        <SearchBar
          value={query}
          onChange={handleQueryChange}
          placeholder={t.searchPlaceholder}
        />
      </div>

      {results.length === 0 && (
        <Paragraph className={styles.noArticles}>
          {query ? fmt(t.noResultsFor, { query }) : t.noResults}
        </Paragraph>
      )}

      <div className={styles.grid} id="article-grid">
        {visibleArticles.map((article, index) => (
          <Fragment key={article.id}>
            {index === firstInEnglish && (
              <h2 className={styles.groupHeading}>{t.englishSection}</h2>
            )}
            <ArticleCard article={article} delay={index * 0.15} />
          </Fragment>
        ))}
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        // Search results are client-only, so only unfiltered pages get URLs.
        hrefForPage={query ? undefined : pageHref}
        className={styles.pagination}
      />
    </>
  );
}
