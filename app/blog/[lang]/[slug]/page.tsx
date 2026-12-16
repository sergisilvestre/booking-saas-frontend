import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { abs, blog, fmtDate, isLang, L, LANGS, postUrl, type Lang } from "../../_lib/data";
import { Footer, Header } from "../../_lib/chrome";

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.flatMap((lang) => blog.posts.map((p) => ({ lang, slug: p[lang].u })));

const find = (lang: string, slug: string) => {
  if (!isLang(lang)) return null;
  const post = blog.posts.find((p) => p[lang].u === slug);
  return post ? { lang: lang as Lang, post } : null;
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const hit = find(lang, slug);
  if (!hit) return {};
  const { post } = hit;
  const tr = post[hit.lang];
  return {
    title: tr.t,
    description: tr.d,
    alternates: {
      canonical: abs(postUrl(hit.lang, post)),
      languages: { ...Object.fromEntries(LANGS.map((l) => [l, abs(postUrl(l, post))])), "x-default": abs(postUrl("es", post)) },
    },
    openGraph: { title: tr.t, description: tr.d, url: abs(postUrl(hit.lang, post)), type: "article", publishedTime: post.date, siteName: blog.brand },
    twitter: { card: "summary", title: tr.t, description: tr.d },
  };
}

export default async function BlogPost({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang: l, slug } = await params;
  const hit = find(l, slug);
  if (!hit) notFound();
  const { lang, post } = hit;
  const tr = post[lang];
  const related = blog.posts.filter((p) => p.id !== post.id).slice(0, 3);
  const url = abs(postUrl(lang, post));
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: tr.t,
      description: tr.d,
      datePublished: post.date,
      dateModified: post.date,
      inLanguage: lang,
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: blog.brand },
      publisher: { "@type": "Organization", name: blog.brand },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: tr.f.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: blog.brand, item: abs("/") },
        { "@type": "ListItem", position: 2, name: L[lang].blog, item: abs(`/blog/${lang}/`) },
        { "@type": "ListItem", position: 3, name: tr.t, item: url },
      ],
    },
  ];
  return (
    <>
      <Header lang={lang} path={(x) => postUrl(x, post)} />
      <main className="bk-wrap bk-article">
        <nav className="bk-crumbs" aria-label="Breadcrumb">
          <a href={blog.home[lang]}>{L[lang].home}</a> / <a href={`/blog/${lang}/`}>{L[lang].blog}</a>
        </nav>
        <span className="bk-tag">{tr.k}</span>
        <h1 className="bk-h1">{tr.t}</h1>
        <p className="bk-meta"><time dateTime={post.date}>{fmtDate(post.date, lang)}</time> · {post.min} {L[lang].min}</p>
        <p className="bk-intro">{tr.i}</p>
        {tr.s.map(([h, p], idx) => (
          <section key={h}>
            <h2>{h}</h2>
            {p.split("\n\n").map((para, n) => <p key={n}>{para}</p>)}
            {idx === 0 && (
              <aside className="bk-mid">
                <strong>{blog.brand}</strong> — {blog.tag[lang]} <a href={blog.home[lang]}>{L[lang].cta} →</a>
              </aside>
            )}
          </section>
        ))}
        <section className="bk-faq">
          <h2>{L[lang].faq}</h2>
          {tr.f.map(([q, a]) => (
            <details key={q}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </section>
        <aside className="bk-cta">
          <p>{blog.tag[lang]}</p>
          <a className="bk-btn" href={blog.home[lang]}>{L[lang].cta} {blog.brand} →</a>
        </aside>
        <section className="bk-related">
          <h2>{L[lang].other}</h2>
          <ul>
            {related.map((p) => <li key={p.id}><a href={postUrl(lang, p)}>{p[lang].t}</a></li>)}
          </ul>
        </section>
      </main>
      <Footer lang={lang} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
