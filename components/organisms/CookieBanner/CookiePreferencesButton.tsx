"use client";

import { ReactNode } from "react";
import { useConsent } from "@/lib/ConsentContext";

type CookiePreferencesButtonProps = {
  children: ReactNode;
  className?: string;
};

/** Re-opens the consent banner, so consent can be withdrawn as easily as it was given. */
export default function CookiePreferencesButton({
  children,
  className,
}: CookiePreferencesButtonProps) {
  const { reopenBanner } = useConsent();

  return (
    <button type="button" onClick={reopenBanner} className={className}>
      {children}
    </button>
  );
}
