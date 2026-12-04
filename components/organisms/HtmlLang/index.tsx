"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { localeFromPath } from "@/lib/i18n";

/**
 * The shared root layout renders <html lang="en">. On the Russian pages this
 * corrects it in the browser, for screen readers, translation prompts and
 * spell-checkers. Search engines read the language from the content itself.
 */
export default function HtmlLang() {
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.lang = localeFromPath(pathname);
  }, [pathname]);

  return null;
}
