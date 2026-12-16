import { blog, L, LANGS, type Lang } from "./data";

export function Header({ lang, path }: { lang: Lang; path: (l: Lang) => string }) {
  return (
    <header className="bk-head">
      <div className="bk-wrap bk-head-in">
        <a className="bk-brand" href={blog.home[lang]}>{blog.brand}</a>
        <nav className="bk-nav" aria-label="Language">
          <a href={`/blog/${lang}/`}>{L[lang].blog}</a>
          {LANGS.map((l) => (
            <a key={l} href={path(l)} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined} className={l === lang ? "on" : ""}>
              {l.toUpperCase()}
            </a>
          ))}
          <a className="bk-hcta" href={blog.home[lang]}>{L[lang].cta}</a>
        </nav>
      </div>
    </header>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  return (
    <footer className="bk-foot">
      <div className="bk-wrap">
        <p><strong>{blog.brand}</strong> — {blog.tag[lang]}</p>
        <p><a href={blog.home[lang]}>{L[lang].cta} →</a></p>
      </div>
    </footer>
  );
}
