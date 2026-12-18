"use client";

import { useState } from "react";
import styles from "./Translations.module.scss";

export type TranslationState = "original" | "translated" | "outdated" | "missing";

export type TranslationTab = {
  key: string;
  /** Language name as its speakers write it. */
  label: string;
  /** English name, for admins who do not read the script. */
  sublabel?: string;
  state: TranslationState;
  dir?: "ltr" | "rtl";
};

export const STATE_LABEL: Record<TranslationState, string> = {
  original: "Original",
  translated: "Translated",
  outdated: "English edited since",
  missing: "Not translated",
};

/**
 * Language tabs over an editor, WordPress-style: the original in one tab,
 * each translation in its own. A tab's editor is created the first time it
 * is opened and then kept, so switching tabs never loses unsaved text.
 */
export default function TranslationTabs({
  tabs,
  panels,
}: {
  tabs: TranslationTab[];
  panels: Record<string, React.ReactNode>;
}) {
  const [active, setActive] = useState(tabs[0]?.key);
  const [opened, setOpened] = useState(() => new Set([tabs[0]?.key]));

  const open = (key: string) => {
    setActive(key);
    setOpened((current) => new Set(current).add(key));
  };

  return (
    <div className={styles.tabsRoot}>
      <div className={styles.tabList} role="tablist" aria-label="Language">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`tab-${tab.key}`}
            aria-selected={active === tab.key}
            aria-controls={`panel-${tab.key}`}
            className={`${styles.tab} ${active === tab.key ? styles.tabActive : ""}`}
            onClick={() => open(tab.key)}
          >
            <span className={styles.tabLabel} dir={tab.dir}>
              {tab.label}
            </span>
            {tab.sublabel && <span className={styles.tabSublabel}>{tab.sublabel}</span>}
            <span className={`${styles.state} ${styles[`state_${tab.state}`]}`}>
              {STATE_LABEL[tab.state]}
            </span>
          </button>
        ))}
      </div>

      {tabs.map((tab) =>
        opened.has(tab.key) ? (
          <div
            key={tab.key}
            role="tabpanel"
            id={`panel-${tab.key}`}
            aria-labelledby={`tab-${tab.key}`}
            hidden={active !== tab.key}
          >
            {panels[tab.key]}
          </div>
        ) : null
      )}
    </div>
  );
}

/** Small per-language chips for the admin lists: KA RU DE AR. */
export function TranslationChips({
  items,
}: {
  items: { locale: string; state: TranslationState }[];
}) {
  return (
    <span className={styles.chips}>
      {items.map((item) => (
        <span
          key={item.locale}
          className={`${styles.chip} ${styles[`chip_${item.state}`]}`}
          title={`${item.locale.toUpperCase()}: ${STATE_LABEL[item.state]}`}
        >
          {item.locale.toUpperCase()}
        </span>
      ))}
    </span>
  );
}
