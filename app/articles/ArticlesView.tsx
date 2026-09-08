"use client";

import { useMemo, useState } from "react";
import Paragraph from "@/components/atoms/Paragraph";
import ArticleCard from "@/components/organisms/ArticleCard";
import SearchBar from "@/components/organisms/SearchBar";
import Pagination from "@/components/organisms/Pagination";
import { searchAndRank, stripHtml } from "@/lib/search";
import styles from "./Articles.module.scss";
import type { Article } from "@prisma/client";

const PAGE_SIZE = 9;

type ArticlesViewProps = {
  articles: Article[];
};

export default function ArticlesView({ articles }: ArticlesViewProps) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const results = useMemo(
    () =>
      searchAndRank(articles, query, [
        (article) => article.title,
        (article) => stripHtml(article.content),
      ]),
    [articles, query],
  );

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleArticles = results.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  function handlePageChange(newPage: number) {
    setPage(newPage);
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
        className={styles.pagination}
      />
    </>
  );
}
