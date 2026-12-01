import type { MetadataRoute } from "next";

import { locales } from "@/i18n/locales";
import { siteUrl } from "./seo";

export const dynamic = "force-static";

const pages = ["", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.flatMap((page) =>
    locales.map((lang) => ({
      url: `${siteUrl}/${lang}${page}/`,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [l, `${siteUrl}/${l}${page}/`])),
      },
    })),
  );
}
