import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import { localizePath, type Locale } from "@/lib/i18n";

const unwrapParagraph = { p: ({ children }: { children?: React.ReactNode }) => <>{children}</> };

/**
 * Markdown from the content files and the database. Site links are written
 * once, without a language ("/day-trips-from-tbilisi"), and point at the
 * reader's language here, so translations never need their links edited.
 *
 * `inline` drops the wrapping <p>, for a sentence inside an element of its own.
 */
export default function Markdown({
  children,
  locale,
  inline = false,
}: {
  children: string;
  locale: Locale;
  inline?: boolean;
}) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      urlTransform={(url) => defaultUrlTransform(localizePath(url, locale))}
      components={inline ? unwrapParagraph : undefined}
    >
      {children}
    </ReactMarkdown>
  );
}
