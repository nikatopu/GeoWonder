import Link from "next/link";
import styles from "./Breadcrumb.module.scss";
import { BASE_URL } from "@/lib/seo";

type BreadcrumbItem = {
  name: string;
  url?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
  /** Accessible name of the trail, in the page's language. */
  label?: string;
};

/** `url`s are site paths already in the page's language (e.g. "/ka/tours"). */
export default function Breadcrumb({ items, label = "Breadcrumb" }: BreadcrumbProps) {
  const ldJson = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.url ? { item: `${BASE_URL}${item.url}` } : {}),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ldJson) }}
      />
      <nav aria-label={label} className={styles.breadcrumb}>
        <ol className={styles.list}>
          {items.map((item, index) => (
            <li key={index} className={styles.item}>
              {/* The current page is plain text; its URL is only for the schema. */}
              {item.url && index < items.length - 1 ? (
                <Link href={item.url} className={styles.link}>
                  {item.name}
                </Link>
              ) : (
                <span className={styles.current}>{item.name}</span>
              )}
              {index < items.length - 1 && (
                <span className={styles.separator} aria-hidden="true">
                  /
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
