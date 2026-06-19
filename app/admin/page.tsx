import Link from "next/link";
import Heading from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import styles from "./Dashboard.module.scss";

export default function AdminDashboardPage() {
  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <Heading level={1}>Admin Dashboard</Heading>
          <Paragraph>Select a section to manage your website&apos;s content.</Paragraph>
        </div>
      </div>
      <div className={styles.grid}>
        <Link href="/admin/articles" className={styles.card}>
          <Heading level={3}>Articles</Heading>
          <Paragraph>
            Create, edit, and delete blog posts and journal entries.
          </Paragraph>
        </Link>
        <Link href="/admin/tours" className={styles.card}>
          <Heading level={3}>Tours</Heading>
          <Paragraph>
            Add new tour packages, update details, and manage photos.
          </Paragraph>
        </Link>
        <Link href="/admin/gallery" className={styles.card}>
          <Heading level={3}>Gallery</Heading>
          <Paragraph>
            Upload and organize photos for the main gallery page.
          </Paragraph>
        </Link>
        <Link href="/admin/settings" className={styles.card}>
          <Heading level={3}>Settings</Heading>
          <Paragraph>Configure site-wide settings and preferences.</Paragraph>
        </Link>
      </div>
    </div>
  );
}
