/**
 * Applies the reviewed tour copy in content/tours/*.md to the database.
 *
 *   npm run tour-content            # dry run: shows what would change
 *   npm run tour-content -- --apply # writes it
 *
 * Each file's frontmatter names the tour by `currentSlug`. Applying sets the
 * new title, slug, descriptions, SEO fields and FAQs, and records the old
 * slug in `previousSlugs` so the old URL 301s to the new one.
 *
 * Run it only after the code that understands markdown descriptions and
 * previousSlugs is deployed — otherwise the live site shows raw "##" marks.
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import yaml from "js-yaml";

const apply = process.argv.includes("--apply");
const dir = path.join(process.cwd(), "content", "tours");
const prisma = new PrismaClient();

function parse(file, text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: missing frontmatter`);
  const data = yaml.load(match[1]);
  for (const key of ["currentSlug", "title", "slug", "shortDescription"]) {
    if (!data[key]) throw new Error(`${file}: missing ${key}`);
  }
  return { ...data, body: match[2].trim() };
}

async function main() {
  const files = (await readdir(dir)).filter((f) => f.endsWith(".md")).sort();
  const drafts = await Promise.all(
    files.map(async (f) => parse(f, await readFile(path.join(dir, f), "utf8")))
  );

  const newSlugs = drafts.map((d) => d.slug);
  const duplicate = newSlugs.find((s, i) => newSlugs.indexOf(s) !== i);
  if (duplicate) throw new Error(`Two drafts use the slug "${duplicate}"`);

  for (const draft of drafts) {
    const tour = await prisma.tour.findFirst({
      where: {
        OR: [
          { slug: draft.currentSlug },
          { slug: draft.slug },
          { previousSlugs: { has: draft.currentSlug } },
        ],
      },
    });

    if (!tour) {
      console.warn(`✗ ${draft.currentSlug}: no tour found — skipped`);
      continue;
    }

    const previousSlugs = [
      ...new Set([...tour.previousSlugs, tour.slug].filter(Boolean)),
    ].filter((s) => s !== draft.slug);

    const words = draft.body.split(/\s+/).length;
    console.log(
      `${apply ? "✓" : "•"} ${tour.slug} → ${draft.slug}\n` +
        `    "${tour.title}" → "${draft.title}"\n` +
        `    description: ${tour.longDescription.split(/\s+/).length} → ${words} words, ` +
        `${(draft.faqs ?? []).length} FAQs, redirects from: ${previousSlugs.join(", ") || "—"}`
    );

    if (!apply) continue;

    await prisma.tour.update({
      where: { id: tour.id },
      data: {
        title: draft.title,
        slug: draft.slug,
        previousSlugs,
        shortDescription: draft.shortDescription,
        longDescription: draft.body,
        metaTitle: draft.metaTitle ?? null,
        metaDescription: draft.metaDescription ?? null,
        region: draft.region ?? null,
        faqs: draft.faqs ?? undefined,
      },
    });
  }

  console.log(
    apply
      ? "\nApplied. Pages refresh within a day, or at once on the next admin save or redeploy."
      : "\nDry run only — nothing written. Add --apply to write these changes."
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
