import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

export type Column<T> = { header: string; cell: (row: T) => ReactNode; className?: string };

/** Responsive table with skeleton loading and empty state. */
export function DataTable<T>({ columns, rows, rowKey, loading, empty = "Nothing to show yet." }: { columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string; loading?: boolean; empty?: string }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50/70 text-xs uppercase tracking-wide text-gray-500">
          <tr>{columns.map((c) => <th key={c.header} scope="col" className={`whitespace-nowrap px-4 py-3 font-medium ${c.className ?? ""}`}>{c.header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {loading && rows.length === 0 && Array.from({ length: 5 }, (_, i) => (
            <tr key={i}>{columns.map((c) => <td key={c.header} className="px-4 py-3.5"><div className="h-4 w-3/4 animate-pulse rounded bg-gray-100" /></td>)}</tr>
          ))}
          {rows.map((r) => (
            <tr key={rowKey(r)} className="transition-colors hover:bg-gray-50/60">
              {columns.map((c) => <td key={c.header} className={`px-4 py-3 text-gray-700 ${c.className ?? ""}`}>{c.cell(r)}</td>)}
            </tr>
          ))}
          {!loading && rows.length === 0 && (
            <tr><td colSpan={columns.length}><EmptyState message={empty} /></td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
      <span className="flex size-10 items-center justify-center rounded-full bg-gray-100 text-gray-400"><Inbox className="size-5" /></span>
      <p className="text-sm text-gray-500">{message}</p>
      {action}
    </div>
  );
}

export function Pagination({ page, lastPage, total, onChange, labels = { previous: "Previous", next: "Next", results: "results" } }: { page: number; lastPage: number; total?: number; onChange: (p: number) => void; labels?: { previous: string; next: string; results: string } }) {
  if (lastPage <= 1) return null;
  const btn = "rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-40";
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
      <span>{total !== undefined ? `${total} ${labels.results}` : ""}</span>
      <div className="flex items-center gap-3">
        <button className={btn} disabled={page <= 1} onClick={() => onChange(page - 1)}>{labels.previous}</button>
        <span>{page} / {lastPage}</span>
        <button className={btn} disabled={page >= lastPage} onClick={() => onChange(page + 1)}>{labels.next}</button>
      </div>
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{children}</p>;
}
