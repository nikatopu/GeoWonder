import React from "react";
import styles from "./Home.module.scss";
import AboutUsSection from "@/components/organisms/HomePage/AboutUsSection";
import ServicesSection from "@/components/organisms/HomePage/ServicesSection";
import ExperiencesSection from "@/components/organisms/HomePage/ExperiencesSection";
import BeyondTourSection from "@/components/organisms/HomePage/BeyondTourSection";
import CtaSection from "@/components/organisms/HomePage/CtaSection";
import HeroSection from "@/components/organisms/HomePage/HeroSection";
import ReviewCTA from "@/components/organisms/ReviewCTA";

export default function HomePage() {
  return (
    <main className={styles.main}>
      <HeroSection key={"hero"} />
      <AboutUsSection key={"about"} />
      <ServicesSection key={"services"} />
      <ExperiencesSection key={"experiences"} />
      <BeyondTourSection key={"beyond"} />
      <ReviewCTA key={"review"} variant="full" />
      <CtaSection key={"cta"} />
    </main>
  );
}
