import prisma from "@/lib/prisma";
import Title from "@/components/atoms/Title";
import Button from "@/components/atoms/Button";
import TourCard from "@/components/organisms/TourCard";
import styles from "./FeaturedToursSection.module.scss";

// Server component: reads the same `position`-ordered tour list the /tours
// page uses, so "featured" always reflects whatever the admin has pinned to
// the top rather than a hardcoded, easily-stale set of ids.
export default async function FeaturedToursSection() {
  const tours = await prisma.tour.findMany({
    orderBy: { position: "asc" },
    take: 3,
    select: {
      id: true,
      slug: true,
      title: true,
      shortDescription: true,
      featureImageUrl: true,
    },
  });

  if (tours.length === 0) return null;

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div className={styles.accentLine} />
        <span className={styles.eyebrow}>Our Experiences</span>
        <Title level={2}>Featured Journeys</Title>
      </div>

      <div className={styles.grid}>
        {tours.map((tour, index) => (
          <TourCard key={tour.id} tour={tour} delay={index * 0.15} />
        ))}
      </div>

      <Button
        as="a"
        href="/tours"
        variant="ghost"
        className={styles.viewAll}
      >
        View All Tours
      </Button>
    </section>
  );
}
