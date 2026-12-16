import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { abs, blog, fmtDate, isLang, L, LANGS, postUrl } from "../_lib/data";
import { Footer, Header } from "../_lib/chrome";

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const title = `${L[lang].blog} — ${blog.brand}`;
  return {
    title,
    description: blog.tag[lang],
    alternates: {
      canonical: abs(`/blog/${lang}/`),
      languages: { ...Object.fromEntries(LANGS.map((l) => [l, abs(`/blog/${l}/`)])), "x-default": abs("/blog/es/") },
    },
    openGraph: { title, description: blog.tag[lang], url: abs(`/blog/${lang}/`), type: "website", siteName: blog.brand },
  };
}

export default async function BlogIndex({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const posts = [...blog.posts].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <Header lang={lang} path={(l) => `/blog/${l}/`} />
      <main className="bk-wrap">
        <h1 className="bk-h1">{L[lang].blog} {blog.brand}</h1>
        <p className="bk-lead">{blog.tag[lang]}</p>
        <div className="bk-grid">
          {posts.map((p) => (
            <article key={p.id} className="bk-card">
              <span className="bk-tag">{p[lang].k}</span>
              <h2><a href={postUrl(lang, p)}>{p[lang].t}</a></h2>
              <p>{p[lang].d}</p>
              <small>{fmtDate(p.date, lang)} · {p.min} {L[lang].min}</small>
            </article>
          ))}
        </div>
      </main>
      <Footer lang={lang} />
    </>
  );
}
