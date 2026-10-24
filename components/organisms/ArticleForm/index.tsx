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

interface BlobInfo {
  blob: () => File;
  filename: () => string;
}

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

  const imageUploadHandler = async (
    blobInfo: BlobInfo,
    _progress: (percent: number) => void
  ): Promise<string> => {
    const file = blobInfo.blob();
    const response = await fetch(`/api/upload?filename=${file.name}`, {
      method: "POST",
      body: file,
    });
    if (!response.ok) throw new Error("Image upload failed");
    const result = await response.json();
    return result.url;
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
              init={{
                height: 520,
                menubar: false,
                plugins:
                  "anchor autolink charmap codesample emoticons image link lists media searchreplace table visualblocks wordcount",
                toolbar:
                  "undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | link image media table | align lineheight | numlist bullist indent outdent | emoticons charmap | removeformat | insertBlock",
                images_upload_handler: imageUploadHandler,
                automatic_uploads: true,
                file_picker_types: "image",
                content_style: `
                  body { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 1.05rem; color: #020800; background: #f8f4e9; padding: 1rem 1.5rem; }
                  .article-callout { background-color: #375e41; color: #f8f4e9; padding: 1.75rem 2rem; margin: 2.5rem 0; border-left: 4px solid #e8b542; }
                  .article-callout strong { display: block; font-family: 'Cinzel', serif; font-size: 0.7rem; letter-spacing: 0.2em; text-transform: uppercase; color: #e8b542; margin-bottom: 0.6rem; }
                  .article-callout p { font-size: 1.1rem; line-height: 1.7; color: rgba(248,244,233,0.9); margin: 0 0 1rem; }
                  .article-callout a { color: #e8b542; text-decoration: none; border-bottom: 1px solid rgba(232,181,66,0.45); }
                  .article-tip { border-left: 3px solid #e8b542; background: rgba(232,181,66,0.07); padding: 1.25rem 1.5rem; margin: 2.5rem 0; }
                  .article-tip strong { display: block; font-family: 'Cinzel', serif; font-size: 0.68rem; letter-spacing: 0.16em; text-transform: uppercase; color: #e8b542; margin-bottom: 0.5rem; }
                  .article-tip p { font-size: 1.05rem; line-height: 1.75; color: rgba(2,8,0,0.75); margin: 0; }
                  .article-info { border-left: 3px solid #a73e2b; background: rgba(167,62,43,0.05); padding: 1.25rem 1.5rem; margin: 2.5rem 0; }
                  .article-info strong { display: block; font-family: 'Cinzel', serif; font-size: 0.68rem; letter-spacing: 0.16em; text-transform: uppercase; color: #a73e2b; margin-bottom: 0.5rem; }
                  .article-info p { font-size: 1.05rem; line-height: 1.75; color: rgba(2,8,0,0.75); margin: 0; }
                  .article-quote { margin: 3rem auto; max-width: 680px; text-align: center; padding: 0 1rem; }
                  .article-quote blockquote { font-style: italic; font-size: 1.6rem; line-height: 1.55; color: #375e41; margin: 0 0 0.75rem; border: none; padding: 0; }
                  .article-quote cite { font-family: 'Cinzel', serif; font-size: 0.68rem; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(2,8,0,0.4); font-style: normal; }
                  .article-qa { margin: 2.5rem 0; border-top: 2px solid #e8b542; }
                  .article-qa::before { content: 'Frequently Asked Questions'; display: block; font-family: 'Cinzel', serif; font-size: 0.65rem; letter-spacing: 0.22em; text-transform: uppercase; color: #e8b542; padding: 1rem 0 0.75rem; }
                  .article-qa-item { padding: 1.5rem 0; border-bottom: 1px solid rgba(2,8,0,0.08); }
                  .article-qa-q { font-family: 'Cinzel', serif; font-size: 1.05rem; font-weight: 700; color: #375e41; margin: 0 0 0.75rem; padding-left: 2rem; position: relative; }
                  .article-qa-q::before { content: 'Q'; position: absolute; left: 0; font-family: 'Cinzel', serif; font-size: 0.65rem; letter-spacing: 0.1em; font-weight: 700; color: #e8b542; top: 0.2rem; }
                  .article-qa-a { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 1.05rem; line-height: 1.8; color: rgba(2,8,0,0.7); margin: 0; padding-left: 2rem; position: relative; }
                  .article-qa-a::before { content: 'A'; position: absolute; left: 0; font-family: 'Cinzel', serif; font-size: 0.65rem; letter-spacing: 0.1em; font-weight: 700; color: rgba(2,8,0,0.3); top: 0.2rem; }
                `,
                setup: (editor: any) => {
                  // Q&A context toolbar — appears when cursor is inside a Q&A item
                  editor.ui.registry.addButton("qaAddItem", {
                    text: "+ Add Q&A",
                    tooltip: "Add a new question & answer below",
                    onAction: () => {
                      const node = editor.selection.getNode();
                      const qaItem = node.closest
                        ? node.closest(".article-qa-item")
                        : null;
                      if (!qaItem) return;
                      const newItem = editor.dom.create(
                        "div",
                        { class: "article-qa-item" },
                        '<p class="article-qa-q">Your question here?</p><p class="article-qa-a">Your answer here.</p>'
                      );
                      editor.dom.insertAfter(newItem, qaItem);
                      const qEl = newItem.querySelector(".article-qa-q");
                      if (qEl) editor.selection.setCursorLocation(qEl, 0);
                      editor.nodeChanged();
                    },
                  });

                  editor.ui.registry.addButton("qaRemoveItem", {
                    text: "✕ Remove",
                    tooltip: "Remove this Q&A item",
                    onAction: () => {
                      const node = editor.selection.getNode();
                      const qaItem = node.closest
                        ? node.closest(".article-qa-item")
                        : null;
                      if (!qaItem) return;
                      const siblings =
                        qaItem.parentElement?.querySelectorAll(
                          ".article-qa-item"
                        ) ?? [];
                      if (siblings.length <= 1) return;
                      const prev =
                        qaItem.previousElementSibling ??
                        qaItem.nextElementSibling;
                      editor.dom.remove(qaItem);
                      if (prev) editor.selection.setCursorLocation(prev, 0);
                      editor.nodeChanged();
                    },
                  });

                  editor.ui.registry.addContextToolbar("qaContextToolbar", {
                    predicate: (node: Element) => {
                      const el =
                        node.nodeType === 3
                          ? (node as any).parentElement
                          : node;
                      return !!el?.closest?.(".article-qa-item");
                    },
                    items: "qaAddItem qaRemoveItem",
                    position: "node",
                    scope: "node",
                  });

                  editor.ui.registry.addMenuButton("insertBlock", {
                    text: "Insert Block",
                    tooltip: "Insert a styled content block",
                    fetch: (callback: (items: any[]) => void) => {
                      callback([
                        {
                          type: "menuitem",
                          text: "Tour Callout",
                          onAction: () => {
                            editor.insertContent(
                              `<div class="article-callout"><strong>Looking for a Tour?</strong><p>Discover our expertly crafted tours across Georgia — from the Caucasus mountains to the Black Sea coast.</p><a href="/tours">View All Tours →</a></div>`
                            );
                          },
                        },
                        {
                          type: "menuitem",
                          text: "Travel Tip",
                          onAction: () => {
                            editor.insertContent(
                              `<div class="article-tip"><strong>Travel Tip</strong><p>Enter your tip or useful information for travellers here.</p></div>`
                            );
                          },
                        },
                        {
                          type: "menuitem",
                          text: "Important Info",
                          onAction: () => {
                            editor.insertContent(
                              `<div class="article-info"><strong>Important</strong><p>Enter important information or a warning for readers here.</p></div>`
                            );
                          },
                        },
                        {
                          type: "menuitem",
                          text: "Pull Quote",
                          onAction: () => {
                            editor.insertContent(
                              `<div class="article-quote"><blockquote>Enter your pull quote here — something memorable from the article.</blockquote><cite>— Source or attribution</cite></div>`
                            );
                          },
                        },
                        {
                          type: "menuitem",
                          text: "Q&A Block",
                          onAction: () => {
                            editor.insertContent(
                              `<div class="article-qa"><div class="article-qa-item"><p class="article-qa-q">What is the best time to visit Georgia?</p><p class="article-qa-a">Spring (April–June) and autumn (September–November) offer the most pleasant weather for sightseeing and outdoor activities.</p></div><div class="article-qa-item"><p class="article-qa-q">Add your second question here?</p><p class="article-qa-a">Add the answer here.</p></div></div>`
                            );
                          },
                        },
                      ]);
                    },
                  });
                },
              }}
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
