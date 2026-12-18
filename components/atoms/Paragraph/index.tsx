import React from "react";
import styles from "./Paragraph.module.scss";

type ParagraphProps = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** Set when the text is in another language than the page (e.g. "en"). */
  lang?: string;
};

const Paragraph = ({ children, className, style, lang }: ParagraphProps) => {
  const combinedClassName = `${className || ""} ${styles.paragraph}`;
  return (
    <p className={combinedClassName} style={style} lang={lang}>
      {children}
    </p>
  );
};

export default Paragraph;
