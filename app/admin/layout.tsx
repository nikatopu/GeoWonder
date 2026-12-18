import Link from "next/link";
import styles from "./AdminLayout.module.scss";

export const metadata = { title: "Admin | GeoWonder", robots: { index: false, follow: false } };

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Its own document: the admin is English-only and has none of the public
  // site's header, footer or language handling.
  return (
    <html lang="en">
      <body>
        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            <div className={styles.sidebarBrand}>
              <h2 className={styles.sidebarTitle}>GeoWonder</h2>
              <p className={styles.sidebarSubtitle}>Admin Panel</p>
            </div>
            <nav className={styles.sidebarNav}>
              <Link href="/admin">Dashboard</Link>
              <Link href="/admin/articles">Articles</Link>
              <Link href="/admin/tours">Tours</Link>
              <Link href="/admin/gallery">Gallery</Link>
              <Link href="/admin/settings">Settings</Link>
            </nav>
            <div className={styles.sidebarFooter}>
              <Link href="/" target="_blank">← View Site</Link>
            </div>
          </aside>
          <main className={styles.mainContent}>{children}</main>
        </div>
      </body>
    </html>
  );
}
