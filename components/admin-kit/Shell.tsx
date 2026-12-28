"use client";

import type { ReactNode } from "react";

export type NavItem = { href: string; label: string; active: boolean };

/** Backoffice frame: sidebar with the section links and an always-visible way back to the app. */
export function AdminFrame({ brand, nav, backHref, backLabel = "Back to app", who, children }: { brand: string; nav: NavItem[]; backHref: string; backLabel?: string; who?: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 md:grid md:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="flex flex-col border-b border-gray-200 bg-white md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <div className="flex h-14 items-center gap-2.5 border-b border-gray-100 px-5">
          <span className="size-6 rounded-md bg-gray-900" />
          <span className="font-semibold tracking-tight">{brand}</span>
          <span className="ml-auto text-[10px] font-semibold uppercase tracking-wider text-gray-400">Admin</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto p-3 md:flex-col">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${n.active ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"}`}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="mt-auto hidden border-t border-gray-100 p-3 md:block">
          <a href={backHref} className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-900">← {backLabel}</a>
          {who && <p className="mt-1 truncate px-3 text-xs text-gray-400">{who}</p>}
        </div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-end border-b border-gray-200 bg-white/80 px-5 backdrop-blur md:px-8">
          <a href={backHref} className="rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50">← {backLabel}</a>
        </header>
        <main className="mx-auto max-w-6xl p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
