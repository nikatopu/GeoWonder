import Link from "next/link";

/**
 * Last-resort 404 for paths outside the public site's routes (the public site
 * has its own, translated one in app/[locale]/not-found.tsx).
 */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <main
          style={{
            minHeight: "70vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "1rem",
            padding: "2rem",
            textAlign: "center",
          }}
        >
          <h1 style={{ fontFamily: "var(--title-font)" }}>Page not found</h1>
          <p>The page you were looking for does not exist.</p>
          <Link href="/">Back to GeoWonder</Link>
        </main>
      </body>
    </html>
  );
}
