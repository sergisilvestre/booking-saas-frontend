"use client";

import { useEffect } from "react";

import { defaultLocale, isLocale } from "@/i18n/locales";
import { isNativeApp } from "@/lib/nativeGoogle";

/** "/" picks the browser language (replaces the locale middleware, which a static export cannot run). */
export default function RootRedirect() {
  useEffect(() => {
    const browser = (navigator.languages?.length ? navigator.languages : [navigator.language])
      .map((language) => language.toLowerCase().split("-")[0])
      .find(isLocale);

    const lang = browser ?? defaultLocale;

    // The Android app is the owner panel: open it directly, or the login if there is no session.
    if (isNativeApp()) {
      window.location.replace(localStorage.getItem("token") ? `/${lang}/dashboard/` : `/${lang}/auth/login/`);
      return;
    }

    window.location.replace(`/${lang}/`);
  }, []);

  return (
    <noscript>
      <meta httpEquiv="refresh" content={`0; url=/${defaultLocale}/`} />
    </noscript>
  );
}
