"use client";

import { Editor } from "@tinymce/tinymce-react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ArticleTranslation } from "@prisma/client";
import Button from "@/components/atoms/Button";
import { LOCALE_INFO, localizePath, type Locale } from "@/lib/i18n";
import { articleEditorInit } from "@/components/organisms/ArticleForm/editor";
import formStyles from "@/components/organisms/ArticleForm/ArticleForm.module.scss";
import styles from "./Translations.module.scss";

type Values = {
  title: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
  featureImageAlt: string;
  ctaText: string;
};

type Props = {
  articleId: string;
  slug: string;
  locale: Exclude<Locale, "en">;
  english: { title: string; content: string; ctaEnabled: boolean };
  initial: ArticleTranslation | null;
};

const CharCount = ({ value, ideal }: { value?: string; ideal: string }) => (
  <span className={formStyles.hint}>
    {(value ?? "").length} characters · ideal {ideal}
  </span>
);

/**
 * One language of an article. Saving publishes it at /<locale>/articles/<slug>;
 * removing it sends that language's readers back to the English article.
 * Until it exists, the article is listed in that language with an "In
 * English" badge.
 */
export default function ArticleTranslationForm({ articleId, slug, locale, english, initial }: Props) {
  const router = useRouter();
  const info = LOCALE_INFO[locale];
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [exists, setExists] = useState(Boolean(initial));
  const publicUrl = localizePath(`/articles/${slug}`, locale);

  const { register, control, handleSubmit, watch, setValue, getValues, reset } = useForm<Values>({
    defaultValues: {
      title: initial?.title ?? "",
      content: initial?.content ?? "",
      metaTitle: initial?.metaTitle ?? "",
      metaDescription: initial?.metaDescription ?? "",
      featureImageAlt: initial?.featureImageAlt ?? "",
      ctaText: initial?.ctaText ?? "",
    },
  });

  const save = async (values: Values) => {
    setSaving(true);
    setStatus(null);
    try {
      const response = await fetch(`/api/articles/${articleId}/translations/${locale}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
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
    if (!window.confirm(`Remove the ${info.englishName} translation? Readers will see the English article instead.`)) {
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const response = await fetch(`/api/articles/${articleId}/translations/${locale}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Removing failed.");
      setExists(false);
      reset({ title: "", content: "", metaTitle: "", metaDescription: "", featureImageAlt: "", ctaText: "" });
      setStatus({ ok: true, text: "Translation removed." });
      router.refresh();
    } catch (error) {
      setStatus({ ok: false, text: error instanceof Error ? error.message : "Removing failed." });
    } finally {
      setSaving(false);
    }
  };

  const startFromEnglish = () => {
    if (getValues("content").trim() && !window.confirm("Replace the text below with the English article?")) {
      return;
    }
    setValue("content", english.content, { shouldDirty: true });
  };

  return (
    <form
      onSubmit={handleSubmit(save, () =>
        setStatus({ ok: false, text: "Add a title (at least 3 characters) and the article text." })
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
            Not translated yet: readers browsing in {info.englishName} see this article in
            English, marked &ldquo;In English&rdquo;. Fill in a title and the text below and
            press <strong>Publish</strong> to give it its own page at {publicUrl}.
          </>
        )}{" "}
        Site links you paste (like /tours/…) automatically open in {info.englishName}.
      </p>

      <div className={formStyles.field}>
        <label htmlFor={`title-${locale}`}>
          Title in {info.englishName}
          <span className={styles.reference}>English: {english.title}</span>
        </label>
        <input
          id={`title-${locale}`}
          {...register("title", { required: true, minLength: 3 })}
          className={formStyles.input}
          lang={locale}
          dir={info.dir}
        />
      </div>

      <div className={formStyles.field}>
        <label htmlFor={`metaTitle-${locale}`}>SEO Title (optional)</label>
        <input
          id={`metaTitle-${locale}`}
          {...register("metaTitle")}
          className={formStyles.input}
          lang={locale}
          dir={info.dir}
        />
        <CharCount value={watch("metaTitle")} ideal="30–50 (“| GeoWonder” is added)" />
      </div>

      <div className={formStyles.field}>
        <label htmlFor={`metaDescription-${locale}`}>
          SEO Description (optional — shown under the title in Google)
        </label>
        <textarea
          id={`metaDescription-${locale}`}
          {...register("metaDescription")}
          className={formStyles.input}
          rows={3}
          lang={locale}
          dir={info.dir}
        />
        <CharCount value={watch("metaDescription")} ideal="140–160" />
      </div>

      <div className={formStyles.field}>
        <label htmlFor={`featureImageAlt-${locale}`}>
          Feature Image Description (alt text, optional)
        </label>
        <input
          id={`featureImageAlt-${locale}`}
          {...register("featureImageAlt")}
          className={formStyles.input}
          lang={locale}
          dir={info.dir}
        />
        <span className={formStyles.hint}>
          The image itself is shared with the English article.
        </span>
      </div>

      <div className={formStyles.field}>
        <label>Content</label>
        <div className={styles.toolbar}>
          <button type="button" className={styles.linkButton} onClick={startFromEnglish}>
            Start from the English text
          </button>
          <span className={formStyles.hint}>
            Copies the English article, with its images and blocks, so you can translate it in place.
          </span>
        </div>
        <Controller
          name="content"
          control={control}
          rules={{ required: true }}
          render={({ field: { onChange, value } }) => (
            <Editor
              apiKey={process.env.NEXT_PUBLIC_TINYMCE_API_KEY}
              value={value}
              onEditorChange={(content) => onChange(content)}
              init={articleEditorInit({ rtl: info.dir === "rtl" })}
            />
          )}
        />
      </div>

      {english.ctaEnabled && (
        <div className={formStyles.field}>
          <label htmlFor={`ctaText-${locale}`}>CTA Headline (optional)</label>
          <input
            id={`ctaText-${locale}`}
            {...register("ctaText")}
            className={formStyles.input}
            lang={locale}
            dir={info.dir}
          />
          <span className={formStyles.hint}>
            Leave blank to use the default {info.englishName} headline.
          </span>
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
