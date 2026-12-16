import raw from "./blog.json";

export type Lang = "es" | "ca" | "en";
export const LANGS: Lang[] = ["es", "ca", "en"];

export type Tr = { u: string; k: string; t: string; d: string; i: string; s: [string, string][]; f: [string, string][] };
export type Post = { id: string; date: string; min: number; es: Tr; ca: Tr; en: Tr };
export type Blog = {
  app: string;
  brand: string;
  siteUrl: string;
  accent: string;
  home: Record<Lang, string>;
  tag: Record<Lang, string>;
  posts: Post[];
};

export const blog = raw as unknown as Blog;
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes("localhost")
  ? process.env.NEXT_PUBLIC_SITE_URL
  : blog.siteUrl
).replace(/\/$/, "");

export const L = {
  es: { blog: "Blog", more: "Leer artículo", min: "min de lectura", back: "Volver al blog", faq: "Preguntas frecuentes", other: "Sigue leyendo", cta: "Pruébalo", all: "Todos los artículos", home: "Inicio", locale: "es-ES", name: "Español" },
  ca: { blog: "Blog", more: "Llegir article", min: "min de lectura", back: "Tornar al blog", faq: "Preguntes freqüents", other: "Continua llegint", cta: "Prova-ho", all: "Tots els articles", home: "Inici", locale: "ca-ES", name: "Català" },
  en: { blog: "Blog", more: "Read article", min: "min read", back: "Back to blog", faq: "FAQ", other: "Keep reading", cta: "Try it", all: "All articles", home: "Home", locale: "en-GB", name: "English" },
} as const;

export const isLang = (v: string): v is Lang => (LANGS as string[]).includes(v);
export const postUrl = (lang: Lang, p: Post) => `/blog/${lang}/${p[lang].u}/`;
export const abs = (path: string) => `${siteUrl}${path}`;
export const fmtDate = (d: string, lang: Lang) =>
  new Date(d + "T12:00:00Z").toLocaleDateString(L[lang].locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
