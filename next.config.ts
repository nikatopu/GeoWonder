import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-XSS-Protection", value: "1; mode=block" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(self)",
  },
];

const nextConfig: NextConfig = {
  images: {
    // Every photo URL is immutable (Vercel Blob adds a random suffix to each
    // upload), so an optimised copy can be kept for 31 days instead of being
    // re-made a minute after it was cached (Next's default).
    minimumCacheTTL: 2678400,
    // WebP only (the default, made explicit): AVIF would double the variants.
    formats: ["image/webp"],
    // Next's defaults minus 3840, which only 4K-wide screens ask for; they get
    // the 2048 copy instead.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    // Public images all have `sizes` or a width of 420+, so smaller widths are
    // never requested; 256 and 384 still serve the 33vw cards (and the admin
    // thumbnails, which get the 256 copy).
    imageSizes: [256, 384],
    // The only quality the site uses (the default). Others are refused rather
    // than optimised, so the image URL cannot be varied into new copies.
    qualities: [75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "rbucnusnulj41l89.public.blob.vercel-storage.com",
      },
      {
        protocol: "http",
        hostname: "26.209.18.191",
      },
      {
        protocol: "https",
        hostname: "www.geowonder.tours",
      },
    ],
  },
  async redirects() {
    // The hand-written Russian pages (Dec 2026) became translations of the
    // English pages, which share the English slugs under /ru.
    return [
      { source: "/ru/gid-v-tbilisi", destination: "/ru/private-tour-guide-tbilisi", permanent: true },
      { source: "/ru/voditel-v-gruzii", destination: "/ru/private-driver-georgia", permanent: true },
      { source: "/ru/transfer-aeroport-tbilisi", destination: "/ru/tbilisi-airport-transfer", permanent: true },
      { source: "/ru/ekskursii-iz-tbilisi", destination: "/ru/day-trips-from-tbilisi", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/(admin|login)(.*)",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
