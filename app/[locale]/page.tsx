import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import styles from "./Home.module.scss";
import AboutUsSection from "@/components/organisms/HomePage/AboutUsSection";
import FeaturedToursSection from "@/components/organisms/HomePage/FeaturedToursSection";
import ServicesSection from "@/components/organisms/HomePage/ServicesSection";
import ExperiencesSection from "@/components/organisms/HomePage/ExperiencesSection";
import BeyondTourSection from "@/components/organisms/HomePage/BeyondTourSection";
import GallerySection from "@/components/organisms/HomePage/GallerySection";
import CtaSection from "@/components/organisms/HomePage/CtaSection";
import HeroSection from "@/components/organisms/HomePage/HeroSection";
import { isLocale } from "@/lib/i18n";
import { getMessages } from "@/lib/i18n/messages";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { home, common } = getMessages(locale);
  return buildMetadata({
    title: home.meta.title,
    absoluteTitle: true,
    description: home.meta.description,
    path: "/",
    locale,
    defaultImageAlt: common.meta.ogImageAlt,
  });
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { home } = getMessages(locale);

  return (
    // The layout already provides <main>.
    <div className={styles.main}>
      <HeroSection key={"hero"} t={home.hero} locale={locale} />
      <AboutUsSection key={"about"} t={home.about} locale={locale} />
      <FeaturedToursSection key={"featured-tours"} t={home.featured} locale={locale} />
      <ServicesSection key={"services"} t={home.services} />
      <ExperiencesSection key={"experiences"} t={home.experiences} />
      <BeyondTourSection key={"beyond"} t={home.beyond} />
      <GallerySection key={"gallery"} t={home.gallery} locale={locale} />
      <CtaSection key={"cta"} t={home.cta} locale={locale} />
    </div>
  );
}
