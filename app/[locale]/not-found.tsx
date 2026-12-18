"use client";

import Link from "next/link";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import Button from "@/components/atoms/Button";
import { localizePath } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import styles from "./NotFound.module.scss";

/** 404 in the language of the section the visitor was in. */
export default function NotFound() {
  const { locale, t } = useI18n();

  return (
    <section className={styles.page}>
      <title>{`${t.notFound.metaTitle} | GeoWonder`}</title>
      <meta name="robots" content="noindex" />
      <span className={styles.eyebrow}>{t.notFound.eyebrow}</span>
      <Title level={1} className={styles.title}>
        {t.notFound.title}
      </Title>
      <div className={styles.accentLine} />
      <Paragraph className={styles.text}>{t.notFound.text}</Paragraph>
      <div className={styles.actions}>
        <Button as="a" href={localizePath("/tours", locale)} variant="primary">
          {t.notFound.tours}
        </Button>
        <Link href={localizePath("/", locale)} className={styles.home}>
          {t.notFound.home}
        </Link>
      </div>
    </section>
  );
}
