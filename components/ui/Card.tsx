import type { ReactNode } from "react";

export function Card({ title, description, actions, children, className = "", flush = false }: { title?: string; description?: string; actions?: ReactNode; children: ReactNode; className?: string; flush?: boolean }) {
  return (
    <section className={`rounded-2xl border border-gray-200 bg-white shadow-sm ${className}`}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <div>
            {title && <h2 className="font-semibold text-gray-900">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-gray-500">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

export function StatCard({ label, value, note, loading }: { label: string; value?: ReactNode; note?: ReactNode; loading?: boolean }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</p>
      {loading ? <div className="mt-3 h-8 w-16 animate-pulse rounded bg-gray-100" /> : <p className="mt-2 text-3xl font-semibold tabular-nums text-gray-900">{value ?? "–"}</p>}
      {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}
    </div>
  );
}
