import Link from "next/link";
import styles from "./Breadcrumb.module.scss";

type BreadcrumbItem = {
  name: string;
  url?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
};

export default function Breadcrumb({ items }: BreadcrumbProps) {
  const baseUrl = "https://www.geowonder.tours";

  const ldJson = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.url ? { item: `${baseUrl}${item.url}` } : {}),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ldJson) }}
      />
      <nav aria-label="breadcrumb" className={styles.breadcrumb}>
        <ol className={styles.list}>
          {items.map((item, index) => (
            <li key={index} className={styles.item}>
              {item.url ? (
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
