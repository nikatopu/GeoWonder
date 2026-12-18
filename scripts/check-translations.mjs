/**
 * Checks the translations against English:
 *   - messages/<locale>/*.json, the site's text;
 *   - content/tours/<locale>/*.md, the tour pages loaded by `npm run tour-translations`.
 *
 *   node scripts/check-translations.mjs                # every locale, every file
 *   node scripts/check-translations.mjs ka             # one locale
 *   node scripts/check-translations.mjs ka landing     # one message file (messages/ka/landing.json)
 *   node scripts/check-translations.mjs ka tours       # that locale's tour files only
 *
 * Errors (exit code 1): a missing key, an object/array/string mismatch, a lost
 * or invented {placeholder}, a changed link target, or a plural form missing a
 * category the language needs. Warnings: lists of a different length, and
 * text left identical to the English.
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import yaml from "js-yaml";

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const MESSAGES = path.join(ROOT, "messages");
const LOCALES = ["ka", "ru", "de", "ar"];

// Text that is the same in every language: brand names, codes, phone formats.
const SAME_EVERYWHERE = new Set(["GeoWonder", "WhatsApp", "+995 555 123 456", "Error 404", "404"]);

const placeholders = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
const linkTargets = (s) => [...s.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]).sort().join(" ");

function check(locale, en, tr, at, report) {
  if (typeof en === "string") {
    if (typeof tr !== "string") return report.error(`${at}: expected text`);
    if (!tr.trim()) return report.error(`${at}: empty`);
    if (placeholders(en) !== placeholders(tr)) {
      report.error(`${at}: placeholders {${placeholders(tr)}} should be {${placeholders(en)}}`);
    }
    if (linkTargets(en) !== linkTargets(tr)) {
      report.error(`${at}: link targets [${linkTargets(tr)}] should be [${linkTargets(en)}]`);
    }
    if (tr === en && en.length > 3 && !SAME_EVERYWHERE.has(en) && !/^[\d\s+()-]+$/.test(en)) {
      report.warn(`${at}: identical to English`);
    }
    return;
  }
  if (Array.isArray(en)) {
    if (!Array.isArray(tr)) return report.error(`${at}: expected a list`);
    if (en.length !== tr.length) report.warn(`${at}: ${tr.length} items, English has ${en.length}`);
    tr.forEach((item, i) => check(locale, en[Math.min(i, en.length - 1)], item, `${at}[${i}]`, report));
    return;
  }
  if (en && typeof en === "object") {
    if (!tr || typeof tr !== "object" || Array.isArray(tr)) return report.error(`${at}: expected an object`);
    const lastKey = at.split(".").pop() ?? "";
    if (lastKey.endsWith("Plural")) {
      const needed = new Intl.PluralRules(locale).resolvedOptions().pluralCategories;
      for (const category of needed) {
        if (typeof tr[category] !== "string") report.error(`${at}: missing plural form "${category}"`);
      }
      const sample = en.other;
      for (const [category, text] of Object.entries(tr)) {
        if (placeholders(text) !== placeholders(sample)) {
          report.error(`${at}.${category}: placeholders should be {${placeholders(sample)}}`);
        }
      }
      return;
    }
    for (const key of Object.keys(en)) {
      if (!(key in tr)) report.error(`${at}.${key}: missing`);
      else check(locale, en[key], tr[key], `${at}.${key}`, report);
    }
    for (const key of Object.keys(tr)) {
      if (!(key in en)) report.error(`${at}.${key}: not in English (typo?)`);
    }
  }
}

async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

const [onlyLocale, onlyFile] = process.argv.slice(2);
const files =
  onlyFile === "tours"
    ? []
    : onlyFile
      ? [`${onlyFile}.json`]
      : (await readdir(path.join(MESSAGES, "en"))).filter((f) => f.endsWith(".json"));
let errors = 0;
let warnings = 0;

for (const locale of onlyLocale ? [onlyLocale] : LOCALES) {
  for (const file of files) {
    const lines = [];
    const report = {
      error: (m) => { errors++; lines.push(`  ✗ ${m}`); },
      warn: (m) => { warnings++; lines.push(`  ! ${m}`); },
    };
    try {
      // "landing.part-a" checks a partial file against the pages it contains.
      const base = file.replace(/\.part-[a-z]+\.json$/, ".json");
      const en = await readJson(path.join(MESSAGES, "en", base));
      const tr = await readJson(path.join(MESSAGES, locale, file));
      const scope = base === file ? en : Object.fromEntries(Object.keys(tr).map((k) => [k, en[k]]));
      for (const key of Object.keys(tr)) if (!(key in en)) report.error(`${key}: not in English`);
      check(locale, scope, tr, file.replace(/\.json$/, ""), report);
    } catch (error) {
      report.error(error.message);
    }
    console.log(`${lines.some((l) => l.includes("✗")) ? "✗" : "✓"} ${locale}/${file}`);
    for (const line of lines) console.log(line);
  }
}

/* ─── Tour pages: content/tours/<locale>/*.md against content/tours/*.md ── */

const TOURS = path.join(ROOT, "content", "tours");

function parseTour(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error("missing or malformed frontmatter (must start with ---)");
  return { data: yaml.load(match[1]), body: match[2].trim() };
}

const count = (re, s) => (s.match(re) ?? []).length;
const bodyLinks = (s) => [...s.matchAll(/\]\((\/[^)\s]*)\)/g)].map((m) => m[1]).sort().join(" ");

if (!onlyFile || onlyFile === "tours") {
  for (const locale of onlyLocale ? [onlyLocale] : LOCALES) {
    const dir = path.join(TOURS, locale);
    const tourFiles = (await readdir(dir).catch(() => [])).filter((f) => f.endsWith(".md")).sort();
    let failed = 0;
    for (const file of tourFiles) {
      const problems = [];
      try {
        const en = parseTour(await readFile(path.join(TOURS, file), "utf8"));
        const tr = parseTour(await readFile(path.join(dir, file), "utf8"));
        for (const key of ["currentSlug", "slug", "region"]) {
          if (en.data[key] !== tr.data[key]) problems.push(`${key} must stay "${en.data[key]}"`);
        }
        for (const key of ["title", "metaTitle", "metaDescription", "shortDescription"]) {
          if (en.data[key] && !tr.data[key]) problems.push(`missing ${key}`);
        }
        if ((tr.data.metaTitle ?? "").length > 60) problems.push("metaTitle over 60 characters");
        if ((en.data.faqs ?? []).length !== (tr.data.faqs ?? []).length) problems.push("FAQ count differs");
        for (const [label, re] of [["## headings", /^## /gm], ["### headings", /^### /gm], ["list items", /^- /gm]]) {
          if (count(re, en.body) !== count(re, tr.body)) problems.push(`${label} differ from English`);
        }
        if (bodyLinks(en.body) !== bodyLinks(tr.body)) problems.push("internal link targets differ from English");
      } catch (error) {
        problems.push(error.message);
      }
      if (problems.length) {
        failed++;
        errors += problems.length;
        console.log(`✗ content/tours/${locale}/${file}\n  ✗ ${problems.join("\n  ✗ ")}`);
      }
    }
    if (tourFiles.length) console.log(`${failed ? "✗" : "✓"} content/tours/${locale}: ${tourFiles.length - failed}/${tourFiles.length} tour files OK`);
  }
}

console.log(`\n${errors} error(s), ${warnings} warning(s)`);
process.exitCode = errors ? 1 : 0;
