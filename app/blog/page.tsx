import type { Metadata } from "next";
import { blog, L, LANGS } from "./_lib/data";

export const metadata: Metadata = { title: `${blog.brand} Blog`, robots: { index: false, follow: true } };

export default function BlogChooser() {
  return (
    <main className="bk-wrap bk-choose">
      <h1>{blog.brand} Blog</h1>
      <ul>
        {LANGS.map((l) => (
          <li key={l}><a href={`/blog/${l}/`} hrefLang={l}>{L[l].name}</a></li>
        ))}
      </ul>
    </main>
  );
}
