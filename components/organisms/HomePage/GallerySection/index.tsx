import prisma from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import Title from "@/components/atoms/Title";
import styles from "./GallerySection.module.scss";
import { localizePath, type Locale } from "@/lib/i18n";
import type { HomeMessages } from "@/lib/i18n/messages";

export default async function GallerySection({
  t,
  locale,
}: {
  t: HomeMessages["gallery"];
  locale: Locale;
}) {
  const images = await prisma.galleryImage.findMany({
    take: 4,
    orderBy: { createdAt: "desc" },
  });

  if (images.length === 0) return null;

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div className={styles.headerText}>
          <div className={styles.accentLine} />
          <span className={styles.eyebrow}>{t.eyebrow}</span>
          <Title level={2}>{t.title}</Title>
        </div>
        <Link href={localizePath("/gallery", locale)} className={styles.softLink}>
          {t.seeAll} <span className={styles.arrow} aria-hidden="true">&#8594;</span>
        </Link>
      </div>

      <div className={styles.grid}>
        {images.map((image, index) => (
          <div key={image.id} className={styles.tile} data-span={index === 0 ? "wide" : undefined}>
            <Image
              src={image.url}
              alt={image.altText}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              style={{ objectFit: "cover" }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
