import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import prisma from "@/lib/prisma";
import { GalleryClientLayout } from "@/components/organisms/GalleryClientLayout";
import Paragraph from "@/components/atoms/Paragraph";
import styles from "./Gallery.module.scss";
import Title from "@/components/atoms/Title";
import Breadcrumb from "@/components/atoms/Breadcrumb";
import { isLocale, localizePath } from "@/lib/i18n";
import { getMessages } from "@/lib/i18n/messages";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { pages, common } = getMessages(locale);
  return buildMetadata({
    title: pages.gallery.meta.title,
    description: pages.gallery.meta.description,
    path: "/gallery",
    locale,
    defaultImageAlt: common.meta.ogImageAlt,
  });
}

const IMAGES_PER_PAGE = 12;

export default async function GalleryPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { pages, common } = getMessages(locale);
  const t = pages.gallery;

  // Fetch only the initial set of images on the server.
  const initialImages = await prisma.galleryImage.findMany({
    take: IMAGES_PER_PAGE,
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className={styles.container}>
      <Breadcrumb
        label={common.breadcrumb.label}
        items={[
          { name: common.breadcrumb.home, url: localizePath("/", locale) },
          { name: common.breadcrumb.gallery, url: localizePath("/gallery", locale) },
        ]}
      />
      <div className={styles.pageHeader}>
        <span className={styles.eyebrow}>{t.eyebrow}</span>
        <Title level={1}>{t.title}</Title>
        <Paragraph>{t.intro}</Paragraph>
        <div className={styles.accentLine} />
      </div>

      {/* Pass the initial images to the client component, which will handle infinite scroll */}
      <GalleryClientLayout
        initialImages={initialImages}
        labels={{ loading: t.loading, end: t.end }}
      />
    </div>
  );
}
