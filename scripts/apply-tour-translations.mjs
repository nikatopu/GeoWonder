/**
 * Loads the tour translations in content/tours/<locale>/*.md into the
 * database (table tour_translations), where the admin can edit them further.
 *
 *   npm run tour-translations                       # dry run: shows what would change
 *   npm run tour-translations -- --apply            # writes it
 *   npm run tour-translations -- --apply --locale ka   # one language only
 *
 * Each file mirrors the English file of the same name in content/tours/:
 * same frontmatter keys, with `slug` naming the tour. A translation that
 * already exists is overwritten, except for its photo captions, which only
 * exist in the admin. Run `npx prisma db push` first so the table exists.
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import yaml from "js-yaml";

const LOCALES = ["ka", "ru", "de", "ar"];
const apply = process.argv.includes("--apply");
const localeArg = process.argv[process.argv.indexOf("--locale") + 1];
const locales = process.argv.includes("--locale") ? [localeArg] : LOCALES;
const root = path.join(process.cwd(), "content", "tours");
const prisma = new PrismaClient();

if (locales.some((l) => !LOCALES.includes(l))) {
  console.error(`--locale must be one of ${LOCALES.join(", ")}`);
  process.exit(2);
}

function parse(file, text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: missing frontmatter`);
  const data = yaml.load(match[1]);
  for (const key of ["slug", "title", "shortDescription"]) {
    if (!data[key]) throw new Error(`${file}: missing ${key}`);
  }
  return { ...data, body: match[2].trim() };
}

async function main() {
  let written = 0;

  for (const locale of locales) {
    const dir = path.join(root, locale);
    const files = (await readdir(dir).catch(() => [])).filter((f) => f.endsWith(".md")).sort();
    console.log(`\n${locale.toUpperCase()} — ${files.length} file(s)`);

    for (const file of files) {
      const draft = parse(`${locale}/${file}`, await readFile(path.join(dir, file), "utf8"));
      const english = parse(file, await readFile(path.join(root, file), "utf8"));
      const tour = await prisma.tour.findFirst({
        where: {
          OR: [
            { slug: draft.slug },
            { slug: draft.currentSlug ?? "" },
            { previousSlugs: { has: draft.slug } },
          ],
        },
        include: { translations: { where: { locale } } },
      });

      if (!tour) {
        console.warn(`  ✗ ${file}: no tour with slug "${draft.slug}" — skipped`);
        continue;
      }

      // Translated from the English file; warn when the admin has since changed the English.
      const drifted = tour.title !== english.title || tour.longDescription.trim() !== english.body;
      const existing = tour.translations[0];
      console.log(
        `  ${apply ? "✓" : "•"} ${tour.slug}: ${existing ? "update" : "create"} "${draft.title}"` +
          `${(draft.faqs ?? []).length ? `, ${draft.faqs.length} FAQs` : ""}` +
          (drifted ? "\n      ! the English tour in the database differs from content/tours/" + file + " — review the translation" : "")
      );

      if (!apply) continue;

      const data = {
        title: draft.title,
        shortDescription: draft.shortDescription,
        longDescription: draft.body,
        metaTitle: draft.metaTitle ?? null,
        metaDescription: draft.metaDescription ?? null,
        faqs: draft.faqs ?? undefined,
      };
      await prisma.tourTranslation.upsert({
        where: { tourId_locale: { tourId: tour.id, locale } },
        create: { tourId: tour.id, locale, ...data },
        update: data,
      });
      written++;
    }
  }

  console.log(
    apply
      ? `\nWrote ${written} translation(s). Pages refresh within a day, or at once on the next admin save or redeploy.`
      : "\nDry run only — nothing written. Add --apply to write these changes."
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
