"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Tells the ad script in <head> (lib/admaven.ts) that the page changed, so no ad follows a visitor onto a user's site. */
export function AdRoute() {
  const pathname = usePathname();
  useEffect(() => {
    (window as Window & { __adSync?: () => void }).__adSync?.();
  }, [pathname]);
  return null;
}
