import prisma from "@/lib/prisma";
import Title from "@/components/atoms/Title";
import Button from "@/components/atoms/Button";
import TourCard from "@/components/organisms/TourCard";
import styles from "./FeaturedToursSection.module.scss";
import { tourCardSelect, toTourCard } from "@/lib/related";
import { localizePath, type Locale } from "@/lib/i18n";
import type { HomeMessages } from "@/lib/i18n/messages";

// Server component: reads the same `position`-ordered tour list the /tours
// page uses, so "featured" always reflects whatever the admin has pinned to
// the top rather than a hardcoded, easily-stale set of ids.
export default async function FeaturedToursSection({
  t,
  locale,
}: {
  t: HomeMessages["featured"];
  locale: Locale;
}) {
  const tours = (
    await prisma.tour.findMany({
      orderBy: { position: "asc" },
      take: 3,
      select: tourCardSelect(locale),
    })
  ).map((tour) => toTourCard(tour, locale));

  if (tours.length === 0) return null;

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div className={styles.accentLine} />
        <span className={styles.eyebrow}>{t.eyebrow}</span>
        <Title level={2}>{t.title}</Title>
      </div>

      <div className={styles.grid}>
        {tours.map((tour, index) => (
          <TourCard key={tour.id} tour={tour} delay={index * 0.15} />
        ))}
      </div>

      <Button
        as="a"
        href={localizePath("/tours", locale)}
        variant="ghost"
        className={styles.viewAll}
      >
        {t.viewAll}
      </Button>
    </section>
  );
}
