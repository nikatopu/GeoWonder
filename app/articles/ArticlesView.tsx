"use client";

import { useMemo, useState } from "react";
import Paragraph from "@/components/atoms/Paragraph";
import ArticleCard, {
  type ArticleSummary,
} from "@/components/organisms/ArticleCard";
import SearchBar from "@/components/organisms/SearchBar";
import Pagination from "@/components/organisms/Pagination";
import { searchAndRank } from "@/lib/search";
import { ARTICLES_PAGE_SIZE } from "@/lib/articles";
import styles from "./Articles.module.scss";

export type SearchableArticle = ArticleSummary & {
  /** Plain-text body, used only for search. */
  searchText: string;
};

type ArticlesViewProps = {
  articles: SearchableArticle[];
  /** From `?page=` — the server renders this page so every page is crawlable. */
  initialPage: number;
};

const pageHref = (page: number) => (page <= 1 ? "/articles" : `/articles?page=${page}`);

export default function ArticlesView({ articles, initialPage }: ArticlesViewProps) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(initialPage);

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
          placeholder="Search articles..."
        />
      </div>

      {results.length === 0 && (
        <Paragraph className={styles.noArticles}>
          {query ? `No articles found for "${query}".` : "No articles found."}
        </Paragraph>
      )}

      <div className={styles.grid} id="article-grid">
        {visibleArticles.map((article, index) => (
          <ArticleCard
            key={article.id}
            article={article}
            delay={index * 0.15}
          />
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
