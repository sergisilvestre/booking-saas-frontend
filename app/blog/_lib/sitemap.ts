import { blog, LANGS, abs, postUrl } from "./data";

export function blogSitemapEntries() {
  return [
    ...LANGS.map((l) => ({ url: abs(`/blog/${l}/`), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...blog.posts.flatMap((p) =>
      LANGS.map((l) => ({ url: abs(postUrl(l, p)), lastModified: p.date, changeFrequency: "monthly" as const, priority: 0.6 })),
    ),
  ];
}
