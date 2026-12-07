import { locales } from "@/i18n/locales";

// Public URL of the site. Set NEXT_PUBLIC_SITE_URL at build time to override.
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://booking.sergisilvestre.es").replace(/\/$/, "");

const ogLocale: Record<string, string> = { ca: "ca_ES", es: "es_ES", en: "en_US" };

export const ogLocaleFor = (lang: string) => ogLocale[lang] ?? "en_US";

export const alternatesFor = (lang: string, path = "") => ({
  canonical: `/${lang}${path}/`,
  languages: {
    ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}/`])),
    "x-default": `/en${path}/`,
  },
});
