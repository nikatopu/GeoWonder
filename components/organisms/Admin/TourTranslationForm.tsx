"use client";

import { useFieldArray, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { TourTranslation } from "@prisma/client";
import Button from "@/components/atoms/Button";
import Heading from "@/components/atoms/Title";
import { parseFaqs, type Faq } from "@/lib/faqs";
import { LOCALE_INFO, type Locale } from "@/lib/i18n";
import { tourHref } from "@/lib/tours";
import formStyles from "./Form.module.scss";
import styles from "./Translations.module.scss";

type Caption = { title: string; description: string };

type Values = {
  title: string;
  shortDescription: string;
  longDescription: string;
  metaTitle: string;
  metaDescription: string;
  faqs: Faq[];
  /** Same order as `english.galleryImages`. */
  captions: Caption[];
};

type Props = {
  tour: { id: string; slug: string | null };
  locale: Exclude<Locale, "en">;
  english: {
    title: string;
    shortDescription: string;
    longDescription: string;
    metaTitle: string | null;
    metaDescription: string | null;
    faqs: unknown;
    galleryImages: { url: string; title: string; description: string }[];
  };
  initial: TourTranslation | null;
};

const CharCount = ({ value, ideal }: { value?: string; ideal: string }) => (
  <span className={formStyles.hint}>
    {(value ?? "").length} characters · ideal {ideal}
  </span>
);

/**
 * One language of a tour. Saving publishes it at /<locale>/tours/<slug>;
 * removing it sends that language's visitors to the English tour page.
 * Photos are shared with the English tour; only their captions are translated.
 */
export default function TourTranslationForm({ tour, locale, english, initial }: Props) {
  const router = useRouter();
  const info = LOCALE_INFO[locale];
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [exists, setExists] = useState(Boolean(initial));
  const publicUrl = tourHref({ id: tour.id, slug: tour.slug }, locale);
  const savedCaptions = (initial?.galleryCaptions ?? {}) as Record<string, Partial<Caption>>;

  const emptyValues: Values = {
    title: "",
    shortDescription: "",
    longDescription: "",
    metaTitle: "",
    metaDescription: "",
    faqs: [],
    captions: english.galleryImages.map(() => ({ title: "", description: "" })),
  };

  const { register, control, handleSubmit, watch, reset, getValues } = useForm<Values>({
    defaultValues: initial
      ? {
          title: initial.title,
          shortDescription: initial.shortDescription,
          longDescription: initial.longDescription,
          metaTitle: initial.metaTitle ?? "",
          metaDescription: initial.metaDescription ?? "",
          faqs: parseFaqs(initial.faqs) ?? [],
          captions: english.galleryImages.map((image) => ({
            title: savedCaptions[image.url]?.title ?? "",
            description: savedCaptions[image.url]?.description ?? "",
          })),
        }
      : emptyValues,
  });
  const { fields: faqFields, append, remove: removeFaq } = useFieldArray({ control, name: "faqs" });

  const save = async (values: Values) => {
    setSaving(true);
    setStatus(null);
    try {
      const galleryCaptions = Object.fromEntries(
        english.galleryImages.map((image, index) => [image.url, values.captions[index]])
      );
      const response = await fetch(`/api/tours/${tour.id}/translations/${locale}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, galleryCaptions }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Saving failed.");
      setExists(true);
      setStatus({ ok: true, text: `Published. Live at ${publicUrl} within a few minutes.` });
      router.refresh();
    } catch (error) {
      setStatus({ ok: false, text: error instanceof Error ? error.message : "Saving failed." });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Remove the ${info.englishName} translation? Visitors will see the English tour instead.`)) {
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const response = await fetch(`/api/tours/${tour.id}/translations/${locale}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Removing failed.");
      setExists(false);
      reset(emptyValues);
      setStatus({ ok: true, text: "Translation removed." });
      router.refresh();
    } catch (error) {
      setStatus({ ok: false, text: error instanceof Error ? error.message : "Removing failed." });
    } finally {
      setSaving(false);
    }
  };

  /** Fills the form with the English, to translate field by field. */
  const startFromEnglish = () => {
    if (getValues("title") && !window.confirm("Replace everything below with the English text?")) return;
    reset({
      title: english.title,
      shortDescription: english.shortDescription,
      longDescription: english.longDescription,
      metaTitle: english.metaTitle ?? "",
      metaDescription: english.metaDescription ?? "",
      faqs: parseFaqs(english.faqs) ?? [],
      captions: english.galleryImages.map((image) => ({
        title: image.title,
        description: image.description,
      })),
    });
  };

  const textProps = { lang: locale, dir: info.dir };

  return (
    <form
      onSubmit={handleSubmit(save, () =>
        setStatus({ ok: false, text: "Fill in the title and both descriptions." })
      )}
      className={formStyles.form}
    >
      <p className={styles.intro}>
        {exists ? (
          <>
            This translation is live at <a href={publicUrl} target="_blank">{publicUrl}</a>.
          </>
        ) : (
          <>
            Not translated yet: visitors browsing in {info.englishName} see this tour in English,
            marked &ldquo;In English&rdquo;. Fill in the fields and press <strong>Publish</strong>.
          </>
        )}{" "}
        <button type="button" className={styles.linkButton} onClick={startFromEnglish}>
          Start from the English text
        </button>
      </p>

      <div className={formStyles.formSection}>
        <Heading level={2}>Tour Details</Heading>
        <div className={formStyles.field}>
          <label htmlFor={`tour-title-${locale}`}>
            Title
            <span className={styles.reference}>English: {english.title}</span>
          </label>
          <input type="text" id={`tour-title-${locale}`} {...register("title", { required: true, minLength: 3 })} {...textProps} />
        </div>
        <div className={formStyles.field}>
          <label htmlFor={`tour-short-${locale}`}>Short Description (for cards)</label>
          <textarea
            id={`tour-short-${locale}`}
            rows={3}
            {...register("shortDescription", { required: true, minLength: 10 })}
            {...textProps}
          />
        </div>
        <div className={formStyles.field}>
          <label htmlFor={`tour-long-${locale}`}>Detailed Description (tour page)</label>
          <span className={formStyles.hint}>
            Markdown, as in English. Keep links as they are (e.g. /day-trips-from-tbilisi):
            they open in {info.englishName} automatically.
          </span>
          <textarea
            id={`tour-long-${locale}`}
            rows={14}
            {...register("longDescription", { required: true, minLength: 50 })}
            {...textProps}
          />
        </div>
      </div>

      <div className={formStyles.formSection}>
        <Heading level={2}>Search &amp; Sharing</Heading>
        <div className={formStyles.field}>
          <label htmlFor={`tour-metaTitle-${locale}`}>SEO Title (optional)</label>
          <input type="text" id={`tour-metaTitle-${locale}`} {...register("metaTitle")} {...textProps} />
          <CharCount value={watch("metaTitle")} ideal="30–50 (“| GeoWonder” is added)" />
        </div>
        <div className={formStyles.field}>
          <label htmlFor={`tour-metaDescription-${locale}`}>SEO Description (optional)</label>
          <textarea id={`tour-metaDescription-${locale}`} rows={3} {...register("metaDescription")} {...textProps} />
          <CharCount value={watch("metaDescription")} ideal="140–160" />
        </div>

        <fieldset className={formStyles.dynamicFieldset}>
          <legend className={formStyles.fieldsetTitle}>Questions About This Tour</legend>
          <span className={formStyles.hint}>
            Leave empty to show the general tour FAQs in {info.englishName}.
          </span>
          {faqFields.map((field, index) => (
            <div key={field.id} className={formStyles.field}>
              <input type="text" placeholder="Question" {...register(`faqs.${index}.question`)} {...textProps} />
              <textarea placeholder="Answer" rows={3} {...register(`faqs.${index}.answer`)} {...textProps} />
              <Button type="button" variant="secondary" onClick={() => removeFaq(index)}>
                Remove question
              </Button>
            </div>
          ))}
          <Button type="button" variant="ghost" onClick={() => append({ question: "", answer: "" })}>
            + Add question
          </Button>
        </fieldset>
      </div>

      {english.galleryImages.length > 0 && (
        <div className={formStyles.formSection}>
          <Heading level={2}>Photo Captions</Heading>
          <span className={formStyles.hint}>
            Photos are shared with the English tour. Captions left empty show in English.
          </span>
          {english.galleryImages.map((image, index) => (
            <div key={image.url} className={styles.captionRow}>
              <img src={image.url} alt="" />
              <div className={styles.captionFields}>
                <input
                  type="text"
                  placeholder={image.title}
                  aria-label={`Caption title (English: ${image.title})`}
                  {...register(`captions.${index}.title`)}
                  {...textProps}
                />
                <input
                  type="text"
                  placeholder={image.description}
                  aria-label={`Caption description (English: ${image.description})`}
                  {...register(`captions.${index}.description`)}
                  {...textProps}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className={styles.toolbar}>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : exists ? "Save Translation" : "Publish Translation"}
        </Button>
        {exists && (
          <button
            type="button"
            className={`${styles.linkButton} ${styles.danger}`}
            onClick={remove}
            disabled={saving}
          >
            Remove translation
          </button>
        )}
        {status && (
          <span className={`${styles.status} ${status.ok ? styles.statusOk : styles.statusError}`}>
            {status.text}
          </span>
        )}
      </div>
    </form>
  );
}
