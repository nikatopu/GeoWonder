import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import Title from "@/components/atoms/Title";
import CookiePreferencesButton from "@/components/organisms/CookieBanner/CookiePreferencesButton";
import styles from "./Privacy.module.scss";

export const metadata: Metadata = buildMetadata({
  title: "Privacy & Cookie Policy",
  description:
    "How GeoWonder handles your data and which cookies we use. No analytics cookies unless you agree; visits are otherwise only counted anonymously.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className={styles.pageContainer}>
      <article className={styles.content}>
        <span className={styles.eyebrow}>Legal</span>
        <Title level={1} className={styles.title}>
          Privacy &amp; Cookie Policy
        </Title>
        <div className={styles.divider} />

        <p className={styles.lead}>
          GeoWonder keeps this simple: we collect as little as possible. We set
          no analytics cookies unless you have told us we may, and without
          them we only count visits anonymously.
        </p>

        <section className={styles.section}>
          <Title level={2}>Cookies we use</Title>
          <p>
            A cookie is a small file a website stores in your browser. We group
            ours into two categories.
          </p>

          <h3 className={styles.subheading}>Strictly necessary</h3>
          <p>
            One entry in your browser&apos;s local storage records the cookie
            choice you made on this site, so we do not have to ask again on every
            page. It contains only your answer and the date you gave it. This is
            the only thing we store before you decide, and it is required for the
            banner to work at all.
          </p>

          <h3 className={styles.subheading}>Analytics — optional</h3>
          <p>
            If you accept, we load two measurement tools. Neither is loaded, and
            neither sets any cookie, unless you have accepted.
          </p>
          <ul className={styles.list}>
            <li>
              <strong>Google Analytics</strong> — tells us how many people visit,
              which pages they read, and roughly which country they are in. We
              have advertising and personalisation features switched off, so this
              data is not used to target ads at you.
            </li>
            <li>
              <strong>Microsoft Clarity</strong> — shows us anonymised, aggregated
              patterns of how pages are used, such as which sections people
              scroll to and where they get stuck. It helps us find broken or
              confusing parts of the site.
            </li>
          </ul>
        </section>

        <section className={styles.section}>
          <Title level={2}>Anonymous visit counts</Title>
          <p>
            Whatever you choose above, we count page views with{" "}
            <strong>Vercel Web Analytics</strong>, the analytics built into our
            hosting. It sets no cookies and stores nothing in your browser, it
            keeps nothing that identifies you, and it cannot recognise you from
            one day to the next or follow you to other sites. It gives us totals
            only: how many visits each page had, which site or search engine
            sent them, and roughly which country and type of device they came
            from. It may also count taps on our WhatsApp, call and email links,
            in the same anonymous way.
          </p>
        </section>

        <section className={styles.section}>
          <Title level={2}>Information you send us</Title>
          <p>
            When you use the contact form, it opens WhatsApp on your own device
            with a message already written for you. Nothing is submitted to our
            website or stored on our servers — the message only reaches us once
            you press send in WhatsApp, and it then lives in that conversation
            exactly like any other message you send. The same applies if you call
            or email us instead.
          </p>
          <p>
            We use the details you send only to answer your enquiry and arrange
            your trip. We do not sell them, and we do not add you to any mailing
            list.
          </p>
        </section>

        <section className={styles.section}>
          <Title level={2}>Changing your mind</Title>
          <p>
            You can withdraw your consent at any time, and we will remove the
            analytics cookies we are able to reach from your browser.
          </p>
          <CookiePreferencesButton className={styles.preferencesButton}>
            Change cookie preferences
          </CookiePreferencesButton>
          <p className={styles.note}>
            You can also clear cookies for this site directly in your browser
            settings, which removes everything regardless of what you chose here.
          </p>
        </section>

        <section className={styles.section}>
          <Title level={2}>Your rights</Title>
          <p>
            If you are in the EU or UK, you have the right to ask what data we
            hold about you, to ask us to correct or delete it, and to object to
            our processing of it. Because we deliberately store so little, this
            is usually a short conversation. Write to us and we will respond.
          </p>
        </section>

        <section className={styles.section}>
          <Title level={2}>Contact</Title>
          <p>
            Questions about this policy? Reach us through the{" "}
            <a href="/contact">contact page</a> and we will get back to you.
          </p>
        </section>
      </article>
    </div>
  );
}
