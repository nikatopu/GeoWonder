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
