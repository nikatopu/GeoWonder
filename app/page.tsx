import React from "react";
import type { Metadata } from "next";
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

export const metadata: Metadata = buildMetadata({
  title: "GeoWonder | Private Tours & Local Guides in Georgia",
  absoluteTitle: true,
  description:
    "Private, fully customizable tours across Georgia with local guides in English, Russian and Georgian. Tbilisi, Kazbegi, Kakheti, Svaneti and more. WhatsApp us 24/7.",
  path: "/",
});

export default function HomePage() {
  return (
    // The root layout already provides <main>.
    <div className={styles.main}>
      <HeroSection key={"hero"} />
      <AboutUsSection key={"about"} />
      <FeaturedToursSection key={"featured-tours"} />
      <ServicesSection key={"services"} />
      <ExperiencesSection key={"experiences"} />
      <BeyondTourSection key={"beyond"} />
      <GallerySection key={"gallery"} />
      <CtaSection key={"cta"} />
    </div>
  );
}
