"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons";
import { useI18n } from "@/lib/i18n/client";
import styles from "./SearchBar.module.scss";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

/** Site-wide search input — used on the Articles and Tours listing pages. */
const SearchBar = ({
  value,
  onChange,
  placeholder = "Search...",
  className,
}: SearchBarProps) => {
  const { t } = useI18n();
  return (
    <div className={`${styles.searchBar} ${className || ""}`}>
      <FontAwesomeIcon icon={faMagnifyingGlass} className={styles.icon} />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={styles.input}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className={styles.clearButton}
          aria-label={t.search.clear}
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
