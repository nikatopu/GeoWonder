"use client";

import { Editor } from "@tinymce/tinymce-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Article } from "@prisma/client";
import Button from "@/components/atoms/Button";
import styles from "./ArticleForm.module.scss";
import { articleEditorInit } from "./editor";

const articleSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  content: z.string().min(20, "Content must be at least 20 characters"),
  ctaEnabled: z.boolean(),
  ctaText: z.string().optional(),
  metaTitle: z.string().max(60, "Keep it under 60 characters.").optional(),
  metaDescription: z
    .string()
    .max(170, "Keep it under 160 characters.")
    .optional(),
  featureImageAlt: z.string().optional(),
});

type ArticleFormData = z.infer<typeof articleSchema>;


type ArticleFormProps = {
  initialData?: Article | null;
};

/** Live length readout, so admins can see when Google would cut a snippet off. */
const CharCount = ({ value, ideal }: { value?: string; ideal: string }) => (
  <span className={styles.hint}>
    {(value ?? "").length} characters · ideal {ideal}
  </span>
);

export function ArticleForm({ initialData }: ArticleFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [featureImageFile, setFeatureImageFile] = useState<File | null>(null);

  const {
    control,
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ArticleFormData>({
    resolver: zodResolver(articleSchema),
    defaultValues: {
      title: initialData?.title ?? "",
      content: initialData?.content ?? "",
      ctaEnabled: initialData?.ctaEnabled ?? true,
      ctaText: initialData?.ctaText ?? "",
      metaTitle: initialData?.metaTitle ?? "",
      metaDescription: initialData?.metaDescription ?? "",
      featureImageAlt: initialData?.featureImageAlt ?? "",
    },
  });

  const ctaEnabled = watch("ctaEnabled");

  const onSubmit = async (data: ArticleFormData) => {
    setIsSubmitting(true);
    const apiEndpoint = initialData
      ? `/api/articles/${initialData.id}`
      : "/api/articles";
    const method = initialData ? "PUT" : "POST";

    try {
      let featureImageUrl = initialData?.featureImageUrl ?? null;
      if (featureImageFile) {
        const upload = await fetch(
          `/api/upload?filename=${encodeURIComponent(featureImageFile.name)}`,
          { method: "POST", body: featureImageFile }
        );
        if (!upload.ok) throw new Error("Feature image upload failed");
        featureImageUrl = (await upload.json()).url;
      }

      const response = await fetch(apiEndpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.title,
          content: data.content,
          ctaEnabled: data.ctaEnabled,
          ctaText: data.ctaText || null,
          metaTitle: data.metaTitle,
          metaDescription: data.metaDescription,
          featureImageUrl,
          featureImageAlt: data.featureImageAlt,
        }),
      });

      if (!response.ok) throw new Error("Failed to save article");

      alert(`Article ${initialData ? "updated" : "created"} successfully!`);
      router.push("/admin");
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
      {/* Title */}
      <div className={styles.field}>
        <label htmlFor="title">Article Title</label>
        <input
          id="title"
          {...register("title")}
          className={styles.input}
          placeholder="Enter article title..."
        />
        {errors.title && (
          <p className={styles.error}>{errors.title.message}</p>
        )}
      </div>

      {/* Search & sharing */}
      <div className={styles.field}>
        <label htmlFor="metaTitle">SEO Title (optional)</label>
        <input id="metaTitle" {...register("metaTitle")} className={styles.input} />
        <CharCount value={watch("metaTitle")} ideal="30–50 (“| GeoWonder” is added)" />
        {errors.metaTitle && (
          <p className={styles.error}>{errors.metaTitle.message}</p>
        )}
      </div>
      <div className={styles.field}>
        <label htmlFor="metaDescription">
          SEO Description (optional — shown under the title in Google)
        </label>
        <textarea
          id="metaDescription"
          {...register("metaDescription")}
          className={styles.input}
          rows={3}
        />
        <CharCount value={watch("metaDescription")} ideal="140–160" />
        {errors.metaDescription && (
          <p className={styles.error}>{errors.metaDescription.message}</p>
        )}
      </div>
      <div className={styles.field}>
        <label htmlFor="featureImage">Feature Image (optional)</label>
        <input
          id="featureImage"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => setFeatureImageFile(event.target.files?.[0] ?? null)}
        />
        <span className={styles.hint}>
          Used on the article card and when the article is shared. If empty,
          the first image in the article is used.
          {initialData?.featureImageUrl && " An image is already set — choose a file only to replace it."}
        </span>
      </div>
      <div className={styles.field}>
        <label htmlFor="featureImageAlt">Feature Image Description (alt text)</label>
        <input
          id="featureImageAlt"
          {...register("featureImageAlt")}
          className={styles.input}
          placeholder="e.g. Gergeti Trinity Church above Stepantsminda in autumn"
        />
      </div>

      {/* Content Editor */}
      <div className={styles.field}>
        <label>Content</label>
        <Controller
          name="content"
          control={control}
          render={({ field: { onChange, value } }) => (
            <Editor
              apiKey={process.env.NEXT_PUBLIC_TINYMCE_API_KEY}
              value={value}
              onEditorChange={(content) => onChange(content)}
              init={articleEditorInit()}
            />
          )}
        />
        {errors.content && (
          <p className={styles.error}>{errors.content.message}</p>
        )}
      </div>

      <div className={styles.divider} />

      {/* CTA Section */}
      <div className={styles.ctaSection}>
        <p className={styles.ctaSectionTitle}>Article CTA Block</p>
        <p className={styles.ctaSectionHint}>
          A call-to-action block shown at the end of this article. Helps readers
          discover your tours and improves SEO conversion.
        </p>

        <label className={styles.toggleRow}>
          <input
            type="checkbox"
            {...register("ctaEnabled")}
            className={styles.toggle}
          />
          <span>Show CTA at end of article</span>
        </label>

        {ctaEnabled && (
          <div className={styles.field}>
            <label htmlFor="ctaText">CTA Headline</label>
            <input
              id="ctaText"
              {...register("ctaText")}
              className={styles.input}
              placeholder="Planning a trip to Georgia? We'll make it unforgettable."
            />
            <p className={styles.ctaSectionHint}>
              Leave blank to use the default headline.
            </p>
          </div>
        )}
      </div>

      <div className={styles.submitRow}>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Saving..."
            : initialData
            ? "Update Article"
            : "Create Article"}
        </Button>
      </div>
    </form>
  );
}
