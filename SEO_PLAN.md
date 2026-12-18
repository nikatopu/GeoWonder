# GeoWonder SEO Audit & Implementation Plan

> **Audited:** 2026-10-23, against the live site (https://www.geowonder.tours) and this repo at commit `fc2faaa`. **Updated 2026-10-24** with the owner's decisions (see §2). Where §2 conflicts with older text below, §2 wins.
> **Goal:** Grow organic traffic that turns into **WhatsApp messages and phone calls** asking for guides and tours.
> **How to use this file:** Work through the phases in order. Each task has the files to touch and a "Done when" check. Tick boxes as you go. Items marked **[OWNER]** need information or action from the business owner. Ask for it, don't invent it.

---

## 0. Executive summary

The site is a fast, modern Next.js 15 app, and its SEO foundations are reasonable: per-page canonicals, a sitemap, robots.txt, JSON-LD, breadcrumbs and server-rendered FAQs. It is still close to invisible in search. A `site:geowonder.tours` search returned nothing, and I found no third-party reviews or citations for the brand. Five problems hold it back:

1. **The pages that should earn money are thin.** Each of the 19 tour pages has only **37–62 words** of unique copy. The other ~700 words are the same 11 FAQs, repeated on all 20 tour URLs. Titles are names like "Batumi 1", "Kakheti 2" and "Skiing", which nobody searches for.
2. **Crawl and indexing bugs.** The sitemap is stale: it was cached on 2026-09-20 and is missing the 3 newest articles. Pagination is client-side only, so the server HTML of `/tours` links just 6 of 19 tours and `/articles` 9 of 12 articles. Article pages never revalidate. hreflang points to a `/ka` page that returns 404. The apex domain redirects with a **307 (temporary)**.
3. **Broken social and search snippets.** On every page except tour detail pages, `og:url` points to the homepage and `og:title`/`og:description` are the homepage's. Article meta descriptions are auto-truncated body text, some starting with `&nbsp;` and a repeated title. Articles have no `og:image`.
4. **Performance problems that hurt rankings.** The homepage `<h1>` is server-rendered at `opacity:0` (framer-motion) and only appears after hydration plus a 0.5s delay, which delays LCP. The hero poster is a **719 KB** 2048px JPEG and the desktop hero video is **17 MB**. About 263 KB of compressed JS loads on the homepage.
5. **No local or off-site presence and no lead measurement.** A Google Business Profile exists (there is a review link), but nothing else does: no TripAdvisor or GetYourGuide/Viator listings, no national tourism directory entry. Not one WhatsApp or call click is tracked, only the contact form submit. Success can't be measured.

**Biggest levers for calls and WhatsApp messages, in order:**
(a) Google Business Profile and the local pack, where tourists already in Tbilisi or Batumi search "tour guide near me" and tap Call or WhatsApp straight from Google;
(b) rewrite the 19 tour pages into real landing pages that target "<place> tour from Tbilisi/Batumi/Kutaisi" queries;
(c) new commercial landing pages: private guide, private driver, airport transfer, multi-day itineraries;
(d) fix the technical bugs above;
(e) blog clusters that link into tours, with WhatsApp CTAs;
(f) a **Russian** version of the site (the guides speak it), then Georgian.

**Search landscape notes**
- "Georgia" is ambiguous with the US state. Copy, titles and schema should keep saying "Georgia (country)", "Tbilisi", "Caucasus" and so on.
- Head terms like "Kazbegi tour" are dominated by aggregators (Viator, GetYourGuide, Expedia, Trip.com, Musement). Win through long-tail queries, the local pack, AI answers, brand searches, and by **also listing on those aggregators**.
- Competitor example: `sakhva-travel.com`, a one-guide operator, ranks for "private guide tbilisi" with dedicated keyword landing pages (`/private-guide-tbilisi/`, `/blog/private-guide-cost-tbilisi/`), Russian-language pages, visible prices, a "reply in 15 minutes" WhatsApp promise and an `llms.txt`. Copy that playbook.
- **FAQ rich results were fully retired by Google on 2026-05-07** (HowTo was retired in 2023). FAQPage JSON-LD is still harmless and useful for AI and LLM answers, but it no longer earns SERP real estate. Don't invest in it for rich results.

---

## 1. Live-site snapshot (evidence)

| Check | Finding |
|---|---|
| `http://geowonder.tours` | 308 → `https://geowonder.tours` → **307** → `https://www.geowonder.tours/`. That is two hops, and the last one is temporary. |
| `http://www.geowonder.tours` | 308 → https www ✅ |
| `/tours/tbilisi/` | 308 → no trailing slash ✅ |
| `/Tours/tbilisi` | 200 (case-insensitive; the canonical fixes it, low priority) |
| `/ka` | **404**, but it's advertised via `<link rel="alternate" hreflang="ka">` on the homepage |
| `/favicon.ico`, `/apple-touch-icon.png` | **404**. The icon is `/geowonder-full.jpeg`, a 1024×1024 JPEG |
| `/llms.txt` | 404 |
| `/sitemap.xml` | `x-vercel-cache: HIT`, `age: 2769953` (~32 days). 34 URLs. **Missing:** `georgia-in-winter-best-places-to-visit-and-ski`, `georgian-food-a-guide-to-the-best-dishes-to-try`, `best-georgian-wines-top-producers-and-bottles-to-try` |
| Homepage `<h1>` | **Two** h1s: "Georgia is not a country" and "you visit". Neither has a keyword. Both are SSR'd with `style="opacity:0;transform:translateY(110%)"` |
| Homepage | Nested `<main>` (layout `<main>` wraps page `<main>`) |
| Elements SSR'd at `opacity:0` | home 25, /tours 9, /articles 11 |
| `og:url` on /tours, /articles, /gallery, /contact, /privacy | `https://www.geowonder.tours` (wrong). The og:title and description are the homepage's too |
| `og:image` | `/geowonder-full.jpeg` declared as 1200×630 but actually 1024×1024 |
| Article pages | No `og:url`, `og:image` or `og:description`. Meta description is the first 160 chars of the body (two start with `&nbsp;` plus a duplicate title). Two articles have a **second `<h1>`** in the body HTML (TinyMCE content) |
| Duplicate content | `the-best-georgian-wines-a-travellers-guide-to-the-worlds-oldest-wine-country` and `best-georgian-wines-top-producers-and-bottles-to-try` have the **same H2 outline**, so they cannibalize each other |
| Hotlinked images | The Georgian food article loads images from `llworldtour.com`, `kingarthurbaking.com`, `eatthistours.com` and **`encrypted-tbn0.gstatic.com` (a Google Images thumbnail)**. The wines-producers article loads one from `iberieli.com`. These are copyright risks and break if the source changes. Several articles also have `alt=""` images |
| Internal links | **Zero** article→tour links. **Zero** tour→article links. No related-tours block |
| Tour pages | 37–62 unique words each. H1 is the bare place name. Same 11 FAQs and the same FAQPage schema on 20 URLs. Generic H2s ("Built around you") |
| `tel:` links | `tel:995598420242`, which is **missing the `+`**. From a foreign SIM this can dial a wrong or invalid number |
| Contact details in HTML | Email `rob.gujabidze@gmail.com`. Socials are `instagram.com/geowonder2025`, `tiktok.com/@bob201515` and `facebook.com/profile.php?id=…`. These are inconsistent with the brand, and the code's fallback is `info@geowonder.tours` |
| Lead tracking | Only `contact_whatsapp_submit` (ContactForm) fires a GA event. No tracking on any `wa.me` or `tel:` click. GA and Clarity load only after consent |
| Sticky mobile WhatsApp/Call bar | Hidden while the cookie banner is open (`StickyContactBar` returns null when `isBannerOpen`), so first-visit mobile users see no sticky CTA |
| Homepage claims | "50+ Unique Tours" but only 19 tours exist; "500+ Happy Travelers". Verify **[OWNER]** |
| PageSpeed | API quota exhausted during the audit. **Re-run PSI/Lighthouse first thing next session** for `/`, `/tours`, `/tours/kazbegi` and one article (mobile) |

---

## 2. Owner decisions and inputs

### 2.1 Decided (2026-10-24)
- **No prices on the website.** No "from" prices, no `Offer`/`price`/`priceRange` in schema, no price figures in copy. Every trip is quoted individually over WhatsApp. Price-intent searches ("private guide Tbilisi cost") are handled by explaining **what affects the price** and inviting a quote. Google Things to Do (needs prices) is out of scope.
- **Every tour is customizable.** All 19 tours are starting points, not fixed packages. Copy everywhere must say this: private, your group only, route, pace and length adjustable. Never call them "packages". *(Done 2026-10-24: homepage stat changed from "50+ Unique Tours" to "100% Customizable Tours"; `/tours` meta description rewritten; admin wording fixed.)*
- **Guide languages: Georgian, English, Russian.** *(Done 2026-10-24: the tour FAQ in `lib/faqs.ts` and `availableLanguage` in `app/layout.tsx` updated.)* Use these three everywhere (schema, landing pages, GBP). Multilingual priority: **Russian first**, Georgian second. No Arabic or Hebrew.
- **No physical office.** The business is an online/mobile tour operator: **service-area business**. In schema keep `addressLocality: "Tbilisi"` + `addressCountry: "GE"` with no street address, and add `areaServed` Georgia (plus Tbilisi, Batumi, Kutaisi as `City`). In GBP, hide the address and set service areas.
- **Hours: online 24/7** (WhatsApp and phone). Schema: `openingHoursSpecification` Mo–Su 00:00–23:59. GBP: "Open 24 hours". Copy: "We answer on WhatsApp 24/7". Only keep this if replies really come at any hour; otherwise state a reply-time promise instead.
- **Email:** `info@geowonder.tours` exists (forwarding). **[OWNER] action:** in Admin → Settings, change the contact email from the Gmail address to `info@geowonder.tours`. Optional: set up Gmail "Send mail as" `info@geowonder.tours` so replies don't reveal the Gmail address.
- **Socials:** keep the current accounts. The handles are odd (`geowonder2025`, `@bob201515`) but the display names say GeoWonder. Use them in `sameAs` as they are.
- **Tour content:** per-tour facts come later. **For now, enlarge each tour description from what we already have** (see 3.0). Don't invent operational facts.

### 2.2 Still open
- [ ] **[OWNER] Per-tour facts** (later): duration, start city, hotel pickup, vehicle, included/excluded, best season, difficulty, 4×4 extras. **Does the Kazbegi tour include Gergeti Trinity Church?** It is the main search term for that trip.
- [ ] **[OWNER] Team:** guide names, photos, languages, years of experience and licences, for an About/Guides page (E-E-A-T).
- [ ] **[OWNER] Reviews:** the GBP URL, current Google review count and rating, and 10–20 testimonials (name, country, month, tour) we may publish.
- [ ] **[OWNER] Search Console access**, see 2.3.
- [ ] **[OWNER] Verify the remaining homepage stats** ("13 years", "500+ Happy Travelers").
- [ ] **[OWNER] Aggregators:** GetYourGuide/Viator/TripAdvisor bookable products **require prices on their platform**, even if the website shows none. Decide whether to list there; a free TripAdvisor business listing with reviews works without prices.

### 2.3 How to give Claude Search Console data
Claude cannot log into Google accounts. Two options:

**A. Quick: export CSVs (recommended to start)**
1. In Search Console, open the `geowonder.tours` property. If it isn't there, first add a **Domain** property and verify it with the DNS TXT record (add the record in Vercel → Domains → DNS records, or at your registrar).
2. **Performance → Search results:** date range "Last 16 months" (or 3), tick all four metrics, then **Export → Download CSV**. The zip contains Queries, Pages, Countries, Devices and Dates.
3. **Indexing → Pages:** Export, plus the details for "Crawled – currently not indexed" and "Discovered – currently not indexed" if present.
4. Unzip into `seo-data/gsc-YYYY-MM-DD/` in the repo root. That folder is in `.gitignore` (added in the session that first uses it). Then tell Claude it's there.

**B. Ongoing: API access with a service account (lets Claude query GSC directly in future sessions)**
1. In Google Cloud Console, create a project → enable the **Google Search Console API**.
2. IAM & Admin → Service accounts → Create → create a **JSON key** and download it.
3. In Search Console → Settings → **Users and permissions** → Add user → paste the service account email (`…@….iam.gserviceaccount.com`) → permission **Restricted** (read-only is enough).
4. Save the key **outside the repo** (e.g. `~/.config/geowonder/gsc-key.json`) and add `GSC_KEY_FILE=/absolute/path` to `.env` (already git-ignored). Claude then writes a small script to pull queries and pages.
   The key is a secret. Never commit it, paste it into chat or upload it anywhere.

Also: in **Bing Webmaster Tools**, use "Import from Google Search Console". It takes about a minute once GSC is verified.

---

## Progress log

### 2026-12-18: Session 3 (branch `feat/i18n`, not merged or deployed)
Owner asked for the whole site in English, Georgian, Russian, German and Arabic, with the tour languages (English, Russian, Georgian only) stated on the German and Arabic pages.

**Done in code:**
- **Routing:** every public page lives in `app/[locale]/`. English keeps its bare URLs (`/tours`); the others are `/ka/…`, `/ru/…`, `/de/…`, `/ar/…`, with the English slugs. `middleware.ts` rewrites bare URLs to `/en/…` internally and 308s `/en/…` back to the bare URL. `<html lang dir>` is now right in the server HTML (Arabic is `dir="rtl"`); `HtmlLang` is gone.
- **Text:** all interface and page copy is in `messages/<locale>/{common,home,pages,landing,faqs}.json`, typed against English so a missing key fails the build. `npm run check-translations` checks placeholders, link targets and plural forms. Landing and itinerary pages are one route (`app/[locale]/[page]`), configured in `lib/landing.ts`.
- **Old Russian pages** (`/ru/gid-v-tbilisi` etc.) were replaced by translations of the English pages and 308 to them (`next.config.ts`).
- **Tours:** new table `tour_translations`. Translations of all 19 tours are in `content/tours/<locale>/*.md`; `npm run tour-translations -- --apply` loads them. Editable per language in the admin tour editor (tabs); photo captions too.
- **Articles:** new table `article_translations`, written by hand in the admin article editor (tabs per language). Owner chose the hybrid fallback: an untranslated article is listed in that language with an "In English" badge and links to the English article; `/xx/articles/<slug>` without a translation 307s to English. hreflang and the sitemap list only real translations. The same applies to tours added later without a translation.
- **Language choice:** the header has a globe language menu (native names, no flags; notes that tours run in EN/RU/KA). A choice is saved in localStorage and mirrored to the `gw_locale` cookie. The bare homepage only sends first-time visitors (never bots or internal clicks) to their language: saved choice → browser languages → country (`x-vercel-ip-country`) → English. Deep pages never redirect; they show a small suggestion card instead.
- **German/Arabic:** a dismissible notice under the header says tours are led only in English, Russian or Georgian; WhatsApp pre-fills and the contact-form message stay in English so the team can read them.
- hreflang on every page (all five + x-default), localized sitemap with alternates, Open Graph locales, `inLanguage` in schema, fonts for Cyrillic/Georgian/Arabic, RTL-safe CSS (logical properties).

**Before deploying [OWNER]:** `npx prisma db push` (adds the two tables; nothing existing changes), then `npm run tour-translations -- --apply`, then merge and deploy. Have a native speaker review the Georgian (and ideally Arabic) copy.

### 2026-12-05: Session 2 (committed and pushed to main)
Context: GA4 showed about 11 users and 0 key events in 30 days. A full market and site analysis is in `reports/Georgia tourism and GeoWonder growth.md` (notes in `research_notes/`, both untracked). Its action plan supersedes §11 for ordering: measurement, then GBP and reviews, then OTAs, partners and Russian marketplaces, then content and ads.

**Done in code (owner-approved):**
- **Cookieless Vercel Web Analytics** (`@vercel/analytics`, in `app/layout.tsx`) counts every visit without consent. `LeadTracker` also sends `whatsapp_click`, `phone_click` and `email_click` as Vercel custom events; these are recorded only on a Vercel Pro plan. The privacy page and cookie banner now disclose it. **[OWNER]:** switch on Web Analytics in Vercel → Project → Analytics.
- **Russian section (Phase 6 started):** `lib/i18n.ts` holds the EN↔RU page pairs and the interface strings. Pages: `/ru` (hub), `/ru/gid-v-tbilisi`, `/ru/voditel-v-gruzii`, `/ru/transfer-aeroport-tbilisi` and `/ru/ekskursii-iz-tbilisi`; content is in `content/landing/ru/*.ts`.
  - `buildMetadata` emits hreflang (en, ru, x-default) and the og:locale pair for any path listed in `TRANSLATIONS`. The sitemap carries the same alternates.
  - The header, footer, sticky bar and cookie banner switch to Russian under /ru. The header has an RU/EN switch that goes to the counterpart page.
  - `<html lang>` stays "en" in the server HTML because the root layout is shared. Russian content carries `lang="ru"`, and `HtmlLang` fixes the `<html>` element in the browser.
  - Russian pages show no tour cards, because the tour pages are English; their hero photo comes from `heroTour`.
- **Itinerary pages:** `/georgia-itinerary-5-days`, `-7-days` and `-10-days` (`content/landing/georgia-itinerary-*.ts`). They emit TouristTrip schema with the stops as `itinerary` and the tours as `subTrip`. They are linked from the footer, from each other, from the private-driver and day-trips pages, and from llms.txt.

**Next in code:** WhatsApp source tags in pre-filled messages (1.13); tour-page carousel H2s and duplicate "make it your own" block; alt text in the competitor article; Russian versions of the top tours (Kazbegi, Kakheti, Mtskheta), then the Batumi, Kutaisi and wine pages; About/Guides page and testimonials once the owner supplies them.

### 2026-10-24: Session 1 (implemented, not yet committed or deployed)
**Done in code** (boxes ticked below):
- **Security fix (urgent, not SEO):** `/api/*` write routes had no authentication. Anyone could edit or delete tours and articles, upload files, or change the site's phone number. `middleware.ts` now requires the admin session for every `/api` route except login and the three public GETs.
- Technical:
  - `lib/seo.ts` `buildMetadata` used on every page (correct canonical, og:url, title and description everywhere)
  - root metadata cleaned up: hreflang `/ka`, keywords and the inherited canonical removed
  - sitemap revalidates hourly, with images, the landing pages and real lastmod dates
  - `refreshSite()` (revalidate plus an IndexNow ping) on every admin write
  - articles revalidate
  - previous-slug and id URLs 301 to the current slug
  - `?page=` pagination with real links; out-of-range pages return 404
  - all 19 tours linked from `/tours`
  - one keyword `<h1>` on the homepage, visible in the server HTML (LCP)
  - nested `<main>` fixed; article body `<h1>` demoted
  - upload filenames slugified
- Assets:
  - hero poster 719 KB → 116 KB WebP, preloaded
  - hero video 17 MB → 5.3 MB (desktop) and 2.4 MB → 1.1 MB (mobile), with audio removed
  - favicon, icon and apple-icon set
  - JPEG share cards (≤ 180 KB, safe for WhatsApp previews) for the site and for each tour and article
- Leads:
  - `tel:+` links
  - `LeadTracker` sends `whatsapp_click`, `phone_click`, `email_click` and `generate_lead` (with `placement` and `tour`) for every contact link
  - sticky bar visible alongside the cookie banner
  - WhatsApp buttons in the desktop header, tour hero, contact page top and article CTA
- Schema: Organization (service-area, 24/7, 3 languages, GBP in sameAs), WebSite, TouristTrip (with TouristAttraction stops and related articles), BlogPosting, Service (landing pages), BreadcrumbList; FAQPage only once per URL.
- Database: added `metaTitle`, `metaDescription`, `featureImageUrl/Alt` and `previousSlugs` to Article, and `metaTitle`, `metaDescription`, `region`, `faqs` and `previousSlugs` to Tour. These are **already pushed to production** (additive). Admin forms edit them, with character counters.
- Content:
  - 7 landing pages live in code (`content/landing/*.ts`): private guide Tbilisi, private driver, airport transfer, day trips from Tbilisi, tours from Batumi, tours from Kutaisi, wine tours
  - footer links to all of them
  - `llms.txt`
  - auto "Tours mentioned in this guide" and "Read before you go" cross-links
- **Tour copy:** 19 drafts in `content/tours/*.md` (600–850 words, 5 FAQs and new titles/slugs each). **Not yet applied.** Apply with `npm run tour-content -- --apply` *after* deploying (dry run already verified).

**Still open in code (next session):** article author Person schema; separate slug editing in admin; wine-article merge (needs a decision on which to keep); re-hosting hotlinked article images and fixing alt text (content edit); decorative watermark PNG; JS diet (LazyMotion, server-render static sections); Consent Mode v2; WhatsApp ref codes; About, Guides and Reviews pages; itinerary pages; Russian site.

**Facts to confirm with the owner after review:** Kazbegi + Gergeti Trinity Church (the tour's own feature photo shows it); what "Bridge of Freedom" means on the Mtskheta tour (drafted as Tbilisi's Bridge of Peace); where the Georgian food tour runs (drafted as Tbilisi or wherever the guests stay); the Gori wine tasting.

---

## 3. Phase 1: Technical fixes (code, do first; roughly one session)

### 1.1 Apex redirect 307 → 308
- [ ] **[OWNER]/Vercel dashboard:** Project → Settings → Domains → `geowonder.tours` → redirect to `www.geowonder.tours` with **308 Permanent**. Ideally also make `http://geowonder.tours` go straight to `https://www…` in one hop.
- Done when: `curl -sI https://geowonder.tours` returns `308` with `location: https://www.geowonder.tours/`.

### 1.2 Sitemap freshness
- [x] `app/sitemap.ts`: add `export const revalidate = 3600;`. For static pages, use real dates (e.g. the latest `updatedAt` of tours for `/tours`, of articles for `/articles`) rather than `new Date()`. Drop `priority`/`changefreq` (Google ignores them; optional).
- [x] Add image sitemap entries for tour pages (Next `MetadataRoute.Sitemap` supports `images: string[]`): the feature image plus gallery images.
- Done when: a newly created article appears in `/sitemap.xml` within an hour without a redeploy.

### 1.3 On-demand revalidation from admin
- [x] In `app/api/tours/route.ts`, `app/api/tours/[id]/route.ts`, `app/api/tours/reorder/route.ts`, `app/api/articles/route.ts`, `app/api/articles/[id]/route.ts`, `app/api/gallery/*` and `app/api/settings/route.ts`, call `revalidatePath()` after writes for the affected paths: `/`, `/tours`, `/tours/[slug]`, `/articles`, `/articles/[slug]`, `/sitemap.xml`, and `/` layout for settings (`revalidatePath('/', 'layout')`).
- [x] `app/articles/[slug]/page.tsx`: add `export const revalidate = 300;` as a safety net. It has none today, so edits never go live until a redeploy.

### 1.4 Remove the fake hreflang
- [x] `app/layout.tsx`: delete `alternates.languages`; `/ka` 404s. Re-add only when the localized routes exist (Phase 6). Also remove `alternates.canonical` from the **root** layout. A canonical inherited by any page that forgets its own would point at the homepage.

### 1.5 Per-page metadata helper (fixes og:url/og:title/og:image everywhere)
Next.js does **not** deep-merge `openGraph`. A child that sets no `openGraph` inherits the root's whole object, including `url: homepage`. A child that sets one replaces it completely.
- [x] Create `lib/seo.ts` with `BASE_URL`, `SITE_NAME`, and `buildMetadata({ title, description, path, image?, type? })`. It should return `title`, `description`, `alternates.canonical`, a full `openGraph` (title, description, url, siteName, locale `en_US`, type, images with width/height/alt) and `twitter`.
- [x] Use it in `app/page.tsx`, `app/tours/page.tsx`, `app/tours/[slug]/page.tsx`, `app/articles/page.tsx`, `app/articles/[slug]/page.tsx`, `app/gallery/page.tsx`, `app/contact/page.tsx` and `app/privacy/page.tsx`. Replace every hardcoded `"https://www.geowonder.tours"` constant (`BASE_URL` is duplicated in several files and in `components/atoms/Breadcrumb`).
- [x] Root `openGraph`: remove `url` and keep only `siteName`, `locale` and `type`.
- [x] Delete the `keywords` meta (no value; it leaks keyword strategy).
- Done when: every page's `og:url` equals its canonical, and the share preview in https://www.opengraph.xyz shows the right title and image for a tour, an article and /contact.

### 1.6 Real OG images and favicons
- [x] Create a true 1200×630 brand OG image (`public/og-default.jpg`, < 200 KB) to replace the 1024×1024 square.
- [x] Add `app/tours/[slug]/opengraph-image.tsx` and `app/articles/[slug]/opengraph-image.tsx` (Next `ImageResponse`): the tour/article photo plus the title overlaid plus the GeoWonder wordmark. Better CTR from WhatsApp, Facebook and Telegram shares.
- [x] Favicons: add `app/icon.png` (512), `app/apple-icon.png` (180) and `app/favicon.ico`, generated from `public/geowonder-round.png` (which is 421 KB; make small versions). Remove `icons.icon: "/geowonder-full.jpeg"` from the layout.
- [x] Fix `app/manifest.ts` icon sizes: they declare 192/512 but the file is 591×587.

### 1.7 Crawlable pagination and listing pages
- [x] `/tours`: there are only 19 tours. **Render all of them in the server HTML** (drop pagination, or keep client search filtering only). Every tour must be linked from `/tours` in the initial HTML.
- [x] `/articles`: switch to URL-based pagination (`/articles?page=2`) with real `<a href>` links rendered by the server component (`searchParams`). Each page gets a self-referencing canonical (`/articles?page=2`) and a unique title ("Georgia Travel Guides: Page 2"). Alternatively render all articles in HTML until there are more than 30.
- [x] `components/organisms/ArticleCard`: add a thumbnail (first image or new `featureImageUrl`; see 1.9) and use `next/link` instead of `motion.a`.
- Done when: `curl -s https://www.geowonder.tours/tours | grep -o 'href="/tours/[^"]*"' | sort -u | wc -l` ≥ 19.

### 1.8 Headings and HTML semantics
- [x] `components/organisms/HomePage/HeroSection`: make **one** `<h1>` with a keyword and keep the poetic line as styling. For example: `<h1><span class="sr-only">Private Tours & Local Guides in Georgia (the country)</span>` + the visual lines as `aria-hidden` spans, **or** a visible eyebrow-style h1 "Private tours & local guides in Georgia" with the poetic line as a `<p>`. Recommended: visible keyword h1, because it also helps conversion.
- [x] `app/page.tsx`: change the inner `<main>` to `<div>` (the layout already provides `<main>`).
- [x] `app/articles/[slug]/page.tsx`: after sanitizing, demote any `<h1>` in article content to `<h2>` (DOMPurify hook or regex on the sanitized string). Also strip leading `&nbsp;` paragraphs.
- [x] `app/tours/[slug]/page.tsx`: H2s should be descriptive ("What's included", "Itinerary: Kazbegi day trip", "Kazbegi tour FAQs"), not "Built around you" or "What You Will See".

### 1.9 Article SEO fields (schema + admin)
- [x] `prisma/schema.prisma` `Article`: add `metaTitle String?`, `metaDescription String?`, `excerpt String?`, `featureImageUrl String?`, `featureImageAlt String?`, `relatedTourIds String[]` (or a relation). Add `metaTitle String?`, `metaDescription String?` and `previousSlugs String[] @default([])` to `Tour`, and `previousSlugs` to `Article`. Write a migration.
- [x] `components/organisms/ArticleForm` and `components/organisms/Admin/TourForm.tsx`: add inputs for these, with live character counters (title ≤ 60, description 140–160).
- [x] `generateMetadata` for articles and tours: prefer `metaTitle`/`metaDescription` and fall back to the current behaviour. In the fallback, decode HTML entities (`&nbsp;`, `&amp;`), skip a leading repeated title, and cut on a word boundary.
- [ ] Article JSON-LD: add `image`, `description`, `mainEntityOfPage`, `inLanguage: "en"`, `author` as a **Person** (guide/author with name and `url` to the About page) where possible, and `publisher` `@id` linking to the Organization.

### 1.10 Slug renames with 301s
- [x] `app/tours/[slug]/page.tsx` `findTour`: if no tour matches the slug, look up `previousSlugs has slug` and call `permanentRedirect('/tours/' + tour.slug)`. If the param is a raw **id** and the tour has a slug, also `permanentRedirect` (today `/tours/<cuid>` renders duplicate content).
- [x] Same for articles (`previousSlugs`).
- [ ] Admin: when a title or slug changes, push the old slug into `previousSlugs`. Allow editing the slug separately from the title (`lib/tours.server.ts` `ensureUniqueTourSlug` currently derives it from the title).
- [ ] One-off: merge the two wine articles (see 4.3) and 301 the weaker one through `previousSlugs`, or a `redirects()` entry in `next.config.ts`.

### 1.11 Hotlinked and missing images
- [ ] Re-upload or replace every external image in article content with your own or licensed photos in Vercel Blob. **Remove the `gstatic.com` and recipe-site images.** Quick list query: `SELECT slug FROM articles WHERE content ~ '<img[^>]+src="https?://(?!rbucnusnulj41l89)'`.
- [ ] Every content image gets a descriptive `alt` ("Gergeti Trinity Church above Stepantsminda in autumn", not "image" or ""). Render content images through `next/image`, or at least add `loading="lazy"`, `width` and `height`.
- [ ] Rename future uploads descriptively: `/api/upload` keeps the original filename, so "Screenshot 2026-06-21 225812.png" becomes the URL. Slugify, e.g. `kazbegi-gergeti-trinity-church.jpg`.

### 1.12 Performance and Core Web Vitals
- [x] **Hero LCP:** in `HeroSection` the `<h1>` must not be SSR'd at `opacity:0`. Use `initial={false}` for the h1, or animate with a CSS keyframe that starts visible (e.g. only `transform`, or `@media (prefers-reduced-motion)` safe). Do the same audit for `ToursView` (whole page wrapped in `motion.div initial={{opacity:0}}`), `TourCard`, `ArticleCard`, `Footer` and other `whileInView` sections. Above-the-fold content must be visible in the SSR HTML. Below-the-fold reveal animations are fine.
- [x] `public/placeholder.jpg` (hero poster, **719 KB**, 2048×1311): convert to WebP/AVIF at ~1600px, < 120 KB. Add `<link rel="preload" as="image" fetchpriority="high">` for it (or render it as a `next/image priority` behind the video).
- [x] `public/videos/georgia-hero.mp4` is **17 MB**. Re-encode (H.264 CRF ~28, 1280–1600px wide, 10–15s loop, no audio track) to < 3 MB, and add a WebM/AV1 version. Keep `georgia-hero-lower.mp4` (2.4 MB) for mobile or shrink it to < 1.2 MB. Consider not loading the video at all on `Save-Data`/slow connections.
- [ ] `public/geowonder-round.png` (421 KB) is used as a decorative watermark. Make a < 40 KB WebP/SVG.
- [ ] JS: about 263 KB of compressed JS on the homepage. Check for FontAwesome full-icon imports, framer-motion on server-renderable sections (`AboutUsSection`, `CtaSection` and `Footer` are `"use client"` only for animation), and `jsdom`/`dompurify` leaking into client bundles. Consider `LazyMotion` + `m` from framer-motion, and making the static sections server components.
- [ ] Re-run PSI for mobile. Targets: LCP < 2.5s, CLS < 0.1, INP < 200ms, Lighthouse SEO 100.

### 1.13 Contact links and lead tracking (needed to measure the goal)
- [x] `lib/settings.ts`: add `telLink(phone)` returning `tel:+${digits}` and use it in `Header`, `StickyContactBar`, `ContactForm` and the tour page. Today `tel:995598420242` lacks the `+`.
- [x] Create `lib/track.ts` with `trackLead(kind: 'whatsapp'|'phone'|'email', placement: string, extra?: {tour?: string})` that calls `window.gtag?.('event', 'generate_lead', {...})`, plus specific `whatsapp_click` and `phone_click` events. Call it in the `onClick` of **every** `wa.me`/`tel:`/`mailto:` link: Header (desktop phone, mobile menu), HeroSection, CtaSection, StickyContactBar, the tour page (both WhatsApp buttons), ContactForm and the article CTA. Pass `placement` (e.g. `"tour_hero_card"`) and the `tour` title.
- [ ] Mark `whatsapp_click`, `phone_click` and `contact_whatsapp_submit` as **Key events** in GA4 **[OWNER]**.
- [ ] Consent: consider Google Consent Mode v2 "advanced" (load gtag with `analytics_storage: denied` by default so cookieless pings and modelled conversions still work before consent). Legal call for the owner. Without it, most leads are invisible in GA.
- [ ] Add UTM-tagged links for the Google Business Profile website button (`?utm_source=google&utm_medium=organic&utm_campaign=gbp`) so GBP traffic is separable.
- [ ] Add a short ref code to WhatsApp prefill messages so the source is visible inside WhatsApp, e.g. `Hello! I'd like to ask about the "Kazbegi Day Tour" (ref: web-tour)`.

### 1.14 Conversion fixes that also help SEO (engagement)
- [x] `StickyContactBar`: don't hide it when the cookie banner is open. Stack the banner above the bar or make the banner compact on mobile.
- [x] Article CTA (`app/articles/[slug]/page.tsx`): the primary button should be **WhatsApp** (prefilled with the article topic), with the contact form secondary. It links only to `/contact` today.
- [x] `app/contact/page.tsx`: show a direct WhatsApp button and the phone number at the top, above the form. The page has **zero** `wa.me` links in HTML. Add the "We reply within X hours on WhatsApp" promise. Fix the image alt "Contact Visual".
- [x] Desktop: show a WhatsApp button in the header nav next to the phone number (currently phone only).

### 1.15 Search engine accounts
- [ ] **[OWNER]** Verify Google Search Console (Domain property via DNS) and Bing Webmaster Tools (import from GSC), and submit `https://www.geowonder.tours/sitemap.xml`. Bing also powers ChatGPT search and DuckDuckGo results.
- [x] Add IndexNow (Bing/Yandex): a key file in `public/` plus a ping on publish from the admin API routes.
- [ ] After deploying Phase 1, use URL Inspection → Request indexing for `/`, `/tours`, and the 19 tour URLs.

---

## 4. Phase 2: Structured data (entity and trust signals)

Keep JSON-LD in sync with visible content. Use stable `@id`s so Google and LLMs connect the entities.

- [ ] **Organization / TravelAgency** (`app/layout.tsx` `buildOrganizationSchema`):
  - `@id: https://www.geowonder.tours/#organization`, `@type: ["TravelAgency","LocalBusiness"]` (or `TourOperator` isn't a schema type, so keep TravelAgency).
  - Add `foundingDate: "2013"`, `openingHoursSpecification` (Mo–Su 00:00–23:59), and `hasMap` (GBP URL). **No** `streetAddress`, `geo` or `priceRange` (service-area business, no prices; see §2.1).
  - `contactPoint` gets `contactOption`, `areaServed: "GE"`, `hoursAvailable` 24/7, and `availableLanguage: ["Georgian","English","Russian"]` (languages already updated).
  - `email: info@geowonder.tours` (once Settings is updated).
  - `sameAs`: add the **Google Business Profile URL**, TripAdvisor, GetYourGuide/Viator supplier page, and YouTube once they exist.
  - `areaServed` as `{ "@type": "Country", "name": "Georgia", "sameAs": "https://en.wikipedia.org/wiki/Georgia_(country)" }` to settle the US-state ambiguity.
  - `knowsLanguage`; an `employee`/`member` Person list for the guides once the About page exists.
- [x] **WebSite** schema on the homepage: `@id: …/#website`, `name: "GeoWonder"`, `alternateName: "GeoWonder Tours"`, `url`, `publisher: {@id: #organization}`. This helps Google show "GeoWonder" as the site name in results.
- [ ] **TouristTrip** (tour pages):
  - Real `touristType` per tour, not the hardcoded `["Adventure","Cultural","Nature"]` everywhere.
  - `itinerary` as an `ItemList` of `TouristAttraction` (with `name`, `description`, `image`, and `sameAs` to the Wikipedia page where one exists).
  - `provider: {@id: #organization}`.
  - **No `offers`** (no prices, per §2.1).
  - `subjectOf` → related articles.
- [ ] **Article/BlogPosting**: see 1.9.
- [ ] **BreadcrumbList** on tour and article pages already exists ✅. Make sure the last item has `item` (current URL) too.
- [ ] **FAQPage**: keep only on pages with **page-specific** FAQs (Phase 3). Remove the duplicated global block from the 19 tour pages, or set `includeSchema={false}` there and keep it on `/tours` only.
- [ ] **Reviews:** Google ignores self-serving `AggregateRating` on LocalBusiness/Organization, so **don't** add star markup for the business. Show real testimonials visibly for conversion, and send review collection to Google, TripAdvisor and GetYourGuide.
- [ ] Validate everything in https://validator.schema.org and the Rich Results Test.

---

## 5. Phase 3: Make the tour pages real landing pages (highest on-site ROI)

Each tour page should target one primary query cluster. Aim for **600–1,200 words of unique, useful content**, real photos, and a WhatsApp CTA above the fold on mobile.

### 3.0 Interim content: enlarge descriptions from existing material (do this before the per-tour facts arrive)
The owner asked for this on 2026-10-24.
- **Source material:** each tour's `title`, `shortDescription` and `longDescription`, plus its gallery stops (`TourImage.title`/`description`), all in the DB, and well-established public facts about the places (history, what the site is, why it's worth seeing, the landscape, seasonal character).
- **Write per tour (~500–800 words of unique copy):**
  - an intro (who it suits, why this route)
  - a "Highlights / Stops" section with one H3 per gallery stop, 80–150 words each
  - "Make it your own": how the tour can be customized (combine with another tour, extend to 2 days, slower pace, family/older travellers, add wine tasting or food, change the start city). This is where the "every tour is customizable" message lives.
  - "Good to know": general, non-committal practical notes (seasonality, mountain weather, comfortable shoes)
  - a closing WhatsApp CTA line
- **Don't invent operational facts:** no specific durations, prices, pickup promises, inclusions, vehicle types or group sizes. Phrase them as "tell us… and we'll plan it" until the owner supplies the facts (§2.2).
- **Process:**
  1. Export current tour data with a read-only script (`lib/scripts/` is git-ignored).
  2. Draft the copy into `content/tours/<slug>.md` so the owner can review it in a PR.
  3. After the owner approves, apply it with `lib/scripts/update-tour-content.ts` against the DB. **Writing to the production DB needs explicit confirmation each time.**
- Do this together with the template changes in 3.2 and the renames in 3.3. Old slugs go into `previousSlugs` for 301s.

### 3.1 Data model additions (`Tour`)
`seoTitle`, `metaDescription`, `startCity` (Tbilisi/Batumi/Kutaisi), `durationText` ("10–11 hours" / "3 days"), `durationMinutes` (number, for schema), `bestSeason`, `difficulty`, `included String[]`, `notIncluded String[]`, `highlights String[]`, `faqs Json` (tour-specific Q&A), `region` (for hub pages), `relatedTourIds`, `previousSlugs`. Expose all of them in `TourForm`.

### 3.2 Page template (`app/tours/[slug]/page.tsx`)
1. H1 = SEO title, e.g. "Kazbegi Day Tour from Tbilisi", with the subtitle from `shortDescription`.
2. A **Quick facts** bar: Private (your group only) · Fully customizable · Guides in English / Russian / Georgian · Answers on WhatsApp 24/7, plus Duration · Starts from · Best season once the owner supplies them. **No price.**
3. **WhatsApp CTA** button visible on mobile without scrolling, plus "Call".
4. An overview of 2–3 paragraphs: what makes this route special and who it suits.
5. **Itinerary / stops**: an H3 per stop (from the gallery images), 60–120 words each, with travel times between stops and a photo.
6. What's included / not included (lists).
7. Practical info: what to wear, road and weather notes, 4×4 options, seasonal closures (e.g. Gudauri pass, Ushguli road).
8. **Tour-specific FAQs**, 4–6 real questions people search. Examples: "How long is the drive from Tbilisi to Kazbegi?", "Is the Gergeti Trinity Church climb included?", "Can we do Kazbegi in winter?"
9. Testimonials for this tour, if any.
10. **Related tours** (3 cards) and **related guides/articles** (2–3 links).
11. A closing WhatsApp CTA.

### 3.3 Proposed titles, slugs and target keywords (confirm facts with **[OWNER]**)

| Current slug | New H1 / SEO title | New slug | Primary keyword(s) |
|---|---|---|---|
| tbilisi | Tbilisi City Tour: Old Town, Sameba & Mtatsminda | `tbilisi-city-tour` | tbilisi city tour, private guide tbilisi, tbilisi walking tour |
| mtskheta | Mtskheta & Jvari Monastery Tour from Tbilisi | `mtskheta-jvari-tour-from-tbilisi` | mtskheta tour, jvari monastery, svetitskhoveli |
| batumi-1 | Batumi City Tour: Botanical Garden & Argo Cable Car | `batumi-city-tour` | batumi city tour, batumi botanical garden tour, guide in batumi |
| batumi-2 | Gonio, Makhuntseti Waterfall & Ali and Nino: Batumi Day Trip | `gonio-makhuntseti-waterfall-tour-batumi` | makhuntseti waterfall tour, gonio fortress, tours from batumi |
| batumi-3 | Mtirala National Park & Dendrological Garden Tour from Batumi | `mtirala-national-park-tour-batumi` | mtirala national park tour |
| svaneti | Svaneti Tour: Mestia, Ushguli & Enguri Dam | `svaneti-tour-mestia-ushguli` | svaneti tour, ushguli tour, mestia tour |
| georgian-cuisine | Georgian Food Tour: Khinkali, Khachapuri & Local Markets | `georgian-food-tour` | georgian food tour, tbilisi food tour, cooking class georgia |
| guria | Guria Tour: Gomismta, Devis Kva Canyon & Tea Tasting | `guria-tour-gomismta` | gomismta, guria tour |
| racha | Racha Tour: Shaori Lake & Nikortsminda Cathedral | `racha-tour-shaori-lake` | racha tour |
| kutaisi-1 | Prometheus Cave & Martvili Canyon Tour from Kutaisi | `prometheus-cave-martvili-canyon-tour` | prometheus cave tour, martvili canyon tour, kutaisi tours |
| kutaisi-2 | Gelati, Motsameta & Tskaltubo Tour from Kutaisi | `gelati-motsameta-tskaltubo-tour` | gelati monastery tour, kutaisi day trip |
| vardzia | Vardzia Cave City & Rabati Fortress Day Trip | `vardzia-rabati-day-trip` | vardzia tour, vardzia day trip from tbilisi |
| gori | Uplistsikhe Cave Town & Gori Tour with Wine Tasting | `uplistsikhe-gori-tour` | uplistsikhe tour, gori stalin museum tour |
| kakheti-1 | Sighnaghi & Kakheti Wine Tour from Tbilisi | `sighnaghi-kakheti-wine-tour` | kakheti wine tour, sighnaghi tour, wine tour from tbilisi |
| kakheti-2 | Kakheti Wine Route: Telavi, Gremi & Kvareli | `telavi-gremi-kvareli-wine-tour` | telavi tour, kvareli wine tunnel |
| kazbegi | Kazbegi Day Tour from Tbilisi: Ananuri, Gudauri & Gergeti | `kazbegi-day-tour-from-tbilisi` | kazbegi tour, kazbegi day trip, gergeti trinity church tour |
| tsalka | Dashbashi Canyon & Diamond Bridge Tour | `dashbashi-canyon-diamond-bridge-tour` | dashbashi canyon tour, diamond bridge georgia |
| bakuriani-and-borjomi | Borjomi & Bakuriani Day Trip | `borjomi-bakuriani-day-trip` | borjomi tour, bakuriani day trip |
| skiing | Ski Tours in Georgia: Gudauri & Bakuriani | `georgia-ski-tour-gudauri-bakuriani` | ski tour georgia, gudauri ski trip |

Title tag pattern (≤ 60 chars where possible): `{Short SEO title} | Private Tour | GeoWonder`.
Meta description pattern (140–160 chars): what you see + "private & fully customizable" + guide languages + "Message us on WhatsApp for a quote". Add hotel pickup only once confirmed.
Old slugs go into `previousSlugs` (301, see 1.10).

### 3.4 Real photos and alt text
- [ ] Use real tour photos (guests and guides) over stock. Alt text pattern: "{Place}: {what's in the photo}, on a GeoWonder private tour".

---

## 6. Phase 4: New commercial landing pages (capture high-intent searches)

These rank for searches that turn into WhatsApp messages. Each needs 800–1,500 words, a quick-facts block, FAQs, testimonials, internal links to tours, and a WhatsApp CTA at the top. Build them as static routes (`app/<slug>/page.tsx`) or as a generic `Page` model if the owner wants to edit them in admin.

| Route | Target queries | Notes |
|---|---|---|
| `/private-tour-guide-tbilisi` | private guide tbilisi, tour guide tbilisi, english speaking guide tbilisi, **russian speaking guide tbilisi** | **Priority #1.** Matches "users calling on WhatsApp for guides". Half-day/full-day guide, languages (EN/RU/KA), **what affects the price (no numbers)**, how to book on WhatsApp |
| `/private-driver-georgia` | private driver georgia, driver with car tbilisi, driver guide georgia | Many travellers search for a driver, not a "tour" |
| `/tbilisi-airport-transfer` | tbilisi airport transfer, kutaisi airport transfer, batumi airport transfer | FAQ says "any hour". Instant-need queries make strong WhatsApp leads. Consider separate pages per airport later |
| `/day-trips-from-tbilisi` | day trips from tbilisi, tours from tbilisi | Hub page linking to Kazbegi, Kakheti, Mtskheta, Vardzia, Uplistsikhe, Dashbashi, Borjomi |
| `/tours-from-batumi` | tours from batumi, batumi excursions, things to do in batumi | Include **cruise-ship passengers** (Batumi port): a "shore excursion" section |
| `/tours-from-kutaisi` | kutaisi tours, tours from kutaisi | Kutaisi airport gets many low-cost arrivals |
| `/georgia-itineraries` (hub) plus `/georgia-itinerary-7-days`, `/georgia-itinerary-10-days`, `/georgia-itinerary-14-days` | georgia itinerary 7 days, georgia tour package, 10 day georgia tour | Multi-day private trips are high-value leads. Day-by-day plan with a "We can run this for you" CTA |
| `/georgia-wine-tours` | georgia wine tour, kakheti wine tour | Hub for Kakheti 1/2, the wine articles and the Gori wine tasting |
| `/svaneti-tours`, `/kazbegi-tours` (optional hubs later) | svaneti tours, kazbegi tours | Once there are multiple variants (1-day / 2-day / trekking) |
| `/about` | geowonder, geowonder reviews | Missing today. Story, team, guides with photos, years, licences, reviews, real contact details. Core E-E-A-T page |
| `/guides` (or inside /about) | — | Guide profiles: name, photo, languages, specialities. Builds trust for "guide" searches |
| `/reviews` | geowonder reviews | Real testimonials plus links to Google/TripAdvisor |

- [x] Add these to the header/footer navigation (footer columns "Tours from…" and "Services") and to the sitemap.

---

## 7. Phase 5: Content strategy (blog → tours)

Current articles (12) are long and generally decent, but they **don't link to any tour** and two overlap.

### 5.1 Fix the existing articles
- [ ] **Merge** `best-georgian-wines-top-producers-and-bottles-to-try` into `the-best-georgian-wines-a-travellers-guide-to-the-worlds-oldest-wine-country` (or the reverse; keep the URL with more impressions in GSC). 301 the other.
- [ ] Review the three older short pieces (`discover-the-best-tours-in-georgia-from-mountains-to-the-sea` ~420 words, `wine-and-culinary-tours-…`, `adventure-and-nature-tours-…`). Either expand them to 1,200+ words with a clear target query or 301 them into the matching hub (e.g. `/georgia-wine-tours`).
- [ ] Add **contextual links** from every article to 2–4 relevant tours/landing pages, using descriptive anchor text ("our Kazbegi day tour from Tbilisi"), plus a "Tours mentioned in this guide" card block at the end (`relatedTourIds`).
- [ ] Add a feature image, metaTitle and metaDescription to all 12 articles.
- [ ] Add an author byline (a real guide) with a short bio and photo, and show "Updated {date}".
- [ ] `10-recommended-tour-companies-in-georgia…`: fine to keep (GeoWonder is #1), but make the GeoWonder section concrete (tours, WhatsApp, reviews) and replace screenshot filenames/alts.

### 5.2 New content calendar (two to four articles a month; each links to tours)
Prioritize planning questions that end with "…so we'll take a guide/driver":
1. How to get from Tbilisi to Kazbegi (marshrutka vs taxi vs private driver vs tour) → Kazbegi tour
2. Gergeti Trinity Church: how to get there, hike vs 4×4 → Kazbegi tour
3. Tbilisi airport to city centre: all options and prices → airport transfer
4. Georgia itinerary 7 days (and 5, 10, 14) → itinerary pages
5. Is Georgia (the country) safe? A local's honest guide → about/contact
6. Georgia visa and entry rules for [top markets] (keep it updated) → general
7. Ushguli and Mestia: Svaneti travel guide → Svaneti tour
8. Vardzia: how to visit from Tbilisi in a day → Vardzia tour
9. Martvili Canyon and Prometheus Cave guide → Kutaisi tour
10. Things to do in Batumi (plus a cruise passenger guide) → Batumi tours
11. Kakheti in one day: Sighnaghi, Bodbe and wineries → Kakheti tours
12. Georgia in winter / Gudauri ski guide (exists; add links) → ski tour
13. Georgia in spring / summer / autumn: seasonal guides → relevant tours
14. What affects the cost of a private guide in Georgia (group size, distance, days, season; no figures, per §2.1) → private guide page
15. Georgian Military Highway: stops guide → Kazbegi tour
16. Uplistsikhe and Gori day trip → Gori tour
17. Dashbashi Canyon and Diamond Bridge guide → Tsalka tour
18. Traveling Georgia with kids / seniors → contact
19. Muslim-friendly / halal travel in Georgia (if targeting Gulf markets) → contact
20. Tbilisi sulfur baths guide → Tbilisi tour

Rules for every article: one clear target query; an answer-first intro (good for AI Overviews and LLM citations); original photos; at least 3 internal links to tours/landings; a WhatsApp CTA box mid-article and at the end; a FAQ section of 3–5 real questions; an author byline; "last updated".

### 5.3 AI search (Google AI Overviews, ChatGPT, Perplexity)
- [x] Add `public/llms.txt`: a concise description of GeoWonder, services, regions, languages, how to book (WhatsApp number), and key URLs. A competitor already has one.
- [ ] Use answer-first paragraphs, clear facts (durations, distances, seasons, languages), tables, and consistent entity names across pages.
- [ ] Make sure `robots.txt` does **not** block GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot or Google-Extended (currently all allowed ✅).
- [ ] Bing Webmaster (ChatGPT search uses Bing), see 1.15.

---

## 8. Phase 6: Multilingual (Russian first, then Georgian; confirmed 2026-10-24)

A big growth lever. Russian-speaking travellers (Russia, Kazakhstan, Belarus, Ukraine, Israel, Central Asia, Armenia, Azerbaijan) are a large share of Georgia's visitors, and most local competitors run Russian pages (e.g. Sakhva Travel's `ekskursii-tbilisi`, `gid-v-tbilisi-na-russkom`). Georgian pages serve domestic travellers and the diaspora: lower priority.

- [x] Architecture (Session 3, also `/de` and `/ar`): subfolders `/ru/...` and later `/ka/...` via Next.js `app/[locale]/` routing (English stays at the root, no `/en`). Use `hreflang` alternates (`en`, `ru`, `ka`, `x-default` → English), set `<html lang>` per locale, and write a localized sitemap. Re-add `alternates.languages` only once these routes exist.
- [ ] **Translate by a human or have a native speaker review**, not raw machine output. Start with: homepage, the top 8 tours, private guide, private driver, airport transfer, contact.
- [ ] Russian keyword targets: экскурсии по Грузии, экскурсии из Тбилиси, гид в Тбилиси, индивидуальный гид Грузия, Казбеги экскурсия из Тбилиси, трансфер аэропорт Тбилиси.
- [x] Localized WhatsApp prefill messages (the team must be able to reply in that language). Session 3: Georgian and Russian pre-fills are translated; German and Arabic stay English.
- [ ] Localized slugs where natural (e.g. `/ru/ekskursii-tbilisi`).
- [x] Only promise languages the team can actually serve. Session 3: German and Arabic pages say tours run in English, Russian or Georgian only.

---

## 9. Phase 7: Off-site, local and reputation (outside the codebase, owner-led)

The biggest driver of **calls and WhatsApp messages from people already in Georgia**.

### 7.1 Google Business Profile (top priority)
- [ ] Set it up as a **service-area business**: hide the address (no office), with service areas Tbilisi, Batumi, Kutaisi, Mtskheta, Kazbegi/Stepantsminda, Kakheti, Mestia and Georgia.
- [ ] Primary category **Tour operator**, secondary: Tour agency, Travel agency, Sightseeing tour agency, Driver service (if applicable).
- [ ] Add **Services** (each tour plus private guide, driver, airport transfer) with descriptions. No prices (§2.1).
- [ ] Turn on **WhatsApp chat** and the call button. Hours: **Open 24 hours**. Description mentions English, Russian and Georgian guides and "every tour customizable".
- [ ] Website link with UTM (see 1.13). Add **Products** for the top tours, linking to the tour pages.
- [ ] Upload 50+ real photos (tours, guides, vehicles, logo, cover) and 1–2 a week ongoing. Add short videos.
- [ ] Weekly **Posts** (seasonal tours, offers, new articles).
- [ ] Seed the **Q&A** section with real FAQs.
- [ ] **Review engine:** after every tour, the guide sends the review link (`https://g.page/r/Cd6fTVEcZ7w4EAE/review`) over WhatsApp with a QR card in the car. Target 5–10 new reviews a month. **Reply to every review.** Ask guests to mention the tour/place by name.
- [ ] Keep NAP (name, address, phone) **identical** across GBP, the site footer/schema and every directory.

### 7.2 Listings and citations
- [ ] **TripAdvisor**: claim or create the business, list each tour, collect reviews. TripAdvisor pages rank for almost every tour query.
- [ ] **GetYourGuide**, **Viator**, plus optionally Klook, Tiqets and Trip.com: list the top 5–8 tours. They take commission, but they own the head terms, build brand searches, and many travellers then WhatsApp the operator directly for the next trip.
- ~~Google Things to Do~~: needs prices and bookable products, so it's out of scope per §2.1.
- [ ] Georgian National Tourism Administration directory: `places.georgia.travel` (Views Georgia Tours is listed there). Apply for a listing.
- [ ] Trustpilot, Facebook page reviews, Apple Maps (Business Connect), Bing Places, Yandex Maps (for the Russian-speaking market), 2GIS, `gde.ge` / local Georgian business directories, Travelstride.
- [ ] Hotel and guesthouse partnerships in Tbilisi, Kazbegi, Mestia and Batumi: cards plus their website link to you. Hostels' "tours" pages.

### 7.3 Links and PR
- [ ] Pitch travel bloggers and YouTubers who cover Georgia: offer a hosted tour for an honest review and a link.
- [ ] Get listed in "best tour companies in Georgia" roundups (contact the authors). HARO-style alternatives (Qwoted, Featured.com) for "Georgia travel" quotes.
- [ ] Reddit (r/Sakartvelo, r/travel, r/solotravel), Lonely Planet forums, TripAdvisor forums: be genuinely helpful and only link when it fits.
- [ ] Guest posts on travel blogs (e.g. "A local guide's 7-day Georgia itinerary").
- [ ] Make the photography linkable: offer images under credit-with-link terms.

### 7.4 Social signals and video
- [ ] Use consistent brand handles (see Owner inputs). Post short tour videos on Instagram Reels, TikTok and **YouTube Shorts**. YouTube videos rank in Google and AI answers. Embed the best video on each tour page (with `VideoObject` schema).

---

## 10. Measurement and KPIs

| KPI | Source | Baseline (fill next session) | 3-month target | 6-month target |
|---|---|---|---|---|
| Indexed pages | GSC → Pages | ? | all sitemap URLs | + new landings |
| Organic clicks/month | GSC | ? | ×3 | ×8 |
| Impressions/month | GSC | ? | ×4 | ×10 |
| `whatsapp_click` + `phone_click` (organic) | GA4 key events | 0 (not tracked) | tracked | ×3 vs month 1 |
| GBP calls + chats + website clicks | GBP Performance | ? | ×2 | ×4 |
| Google reviews | GBP | ? | +20 | +50 |
| Top-10 keywords | GSC / rank tracker | ? | 15 | 50 |

Review monthly: GSC queries with impressions but CTR < 2% → rewrite title/meta. Pages ranking 8–20 → add content and internal links.

---

## 11. Suggested execution order for the next sessions

1. **Session 1 (code, quick wins):** 1.1–1.8, 1.13, 1.14 (technical, metadata helper, crawlable lists, headings, tel `+`, lead tracking, sticky bar, contact page). Re-run PSI and record the baseline in §10.
2. **Session 2 (code + data):** 1.9–1.12 (Prisma fields, admin form inputs, slug redirects, image fixes, hero performance) and Phase 2 schema.
3. **Session 3 (content):** Phase 3. Rebuild the tour template and rewrite the 19 tours with the new titles, slugs and enlarged copy from existing material (3.0). Owner reviews the drafts before anything is written to the DB. Per-tour facts are layered in later.
4. **Session 4 (content):** Phase 4 landing pages: private guide, driver, airport transfer, day trips, about.
5. **Ongoing:** Phase 5 articles (two to four a month), Phase 7 off-site (owner), Phase 6 multilingual once languages are confirmed.

### Key files reference
- Metadata/schema root: `app/layout.tsx`
- Sitemap: `app/sitemap.ts` · robots: `public/robots.txt` · manifest: `app/manifest.ts`
- Tour detail: `app/tours/[slug]/page.tsx` · Tours list: `app/tours/page.tsx`, `app/tours/ToursView.tsx`
- Article detail: `app/articles/[slug]/page.tsx` · list: `app/articles/page.tsx`, `app/articles/ArticlesView.tsx`
- Contact: `app/contact/page.tsx`, `components/organisms/ContactForm/index.tsx`
- CTAs: `components/organisms/StickyContactBar`, `components/organisms/Header`, `components/organisms/HomePage/HeroSection`, `components/organisms/HomePage/CtaSection`
- Analytics/consent: `components/organisms/Analytics/index.tsx`, `lib/ConsentContext.tsx`
- Settings/phone helpers: `lib/settings.ts` · FAQs: `lib/faqs.ts` · Breadcrumb schema: `components/atoms/Breadcrumb`
- DB: `prisma/schema.prisma` · Admin forms: `components/organisms/Admin/TourForm.tsx`, `components/organisms/ArticleForm/index.tsx`
- Write APIs (add `revalidatePath`): `app/api/tours/**`, `app/api/articles/**`, `app/api/settings/route.ts`, `app/api/gallery/**`
- Dead code: `lib/articles.ts` (mock data, unused); safe to delete.
