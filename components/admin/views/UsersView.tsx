"use client";

import { useEffect, useState } from "react";
import type { AdminApi, AdminUser } from "@/components/admin-kit/types";
import { ago, fmtDate, initials } from "@/components/admin-kit/format";

type Sort = "name" | "usage_count" | "last_active_at" | "created_at";
type Action = { kind: "suspend" | "unsuspend" | "revoke" | "delete"; user: AdminUser };

const COPY: Record<Action["kind"], { title: (u: AdminUser) => string; body: string; cta: string; danger: boolean }> = {
  suspend: { title: (u) => `Suspend ${u.name}?`, body: "They will be signed out everywhere and every request is refused until you reactivate the account.", cta: "Suspend", danger: true },
  unsuspend: { title: (u) => `Reactivate ${u.name}?`, body: "They will be able to use the app again.", cta: "Reactivate", danger: false },
  revoke: { title: (u) => `Sign ${u.name} out everywhere?`, body: "Every active session is closed. They can sign in again.", cta: "Sign out", danger: false },
  delete: { title: (u) => `Delete ${u.name}?`, body: "The account is permanently deleted. This cannot be undone.", cta: "Delete user", danger: true },
};

const btn = "inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-40";

/** Users manager: search, status filter, sortable table, account actions and CSV export. */
export function UsersView({ api, usageLabel }: { api: AdminApi; usageLabel?: string }) {
  const [rows, setRows] = useState<AdminUser[]>([]);
  const [meta, setMeta] = useState({ total: 0, from: 0 as number | null, to: 0 as number | null, last: 1 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<Sort>("created_at");
  const [dir, setDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState<Action | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [tick, setTick] = useState(0);
  const [hasUsage, setHasUsage] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      api
        .users({ page, search, status, sort, dir })
        .then((r) => {
          setRows(r.data);
          setMeta({ total: r.total, from: r.from, to: r.to, last: r.last_page });
          if (r.data.length) setHasUsage(r.data.some((u) => u.usage_count !== null));
        })
        .catch(() => setToast("Could not load users"))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [api, page, search, status, sort, dir, tick]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const sortBy = (col: Sort) => {
    setPage(1);
    if (col === sort) setDir(dir === "asc" ? "desc" : "asc");
    else {
      setSort(col);
      setDir(col === "name" ? "asc" : "desc");
    }
  };

  const run = async () => {
    if (!action) return;
    setBusy(true);
    try {
      const id = action.user.id;
      if (action.kind === "suspend") await api.suspend(id);
      if (action.kind === "unsuspend") await api.unsuspend(id);
      if (action.kind === "revoke") await api.revoke(id);
      if (action.kind === "delete") await api.remove(id);
      setToast(`${COPY[action.kind].cta} done`);
      setAction(null);
      setTick((n) => n + 1);
    } catch (e) {
      setToast(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const th = (col: Sort, text: string) => (
    <th className="whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
      <button onClick={() => sortBy(col)} className="inline-flex items-center gap-1 hover:text-gray-900">
        {text}
        {sort === col && <span aria-hidden>{dir === "asc" ? "↑" : "↓"}</span>}
      </button>
    </th>
  );
  const plain = (text: string) => <th className="whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">{text}</th>;
  const act = "rounded-md px-2 py-1 text-xs font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-900";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Users</h1>
          <p className="mt-1 text-sm text-gray-500">Everyone who has signed up, with usage and account controls.</p>
        </div>
        <button className={btn} onClick={() => api.exportCsv({ search, status }).catch(() => setToast("Export failed"))}>↓ Export CSV</button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 p-4">
          <input
            type="text"
            placeholder="Search by name or email"
            aria-label="Search users"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="h-10 min-w-56 flex-1 rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 placeholder:text-gray-400 focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
          />
          <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5">
            {["all", "active", "suspended"].map((s) => (
              <button
                key={s}
                onClick={() => {
                  setPage(1);
                  setStatus(s);
                }}
                className={`rounded-md px-3 py-1.5 text-sm ${status === s ? "bg-white font-medium text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"}`}
              >
                {s[0].toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-gray-100 bg-gray-50">
              <tr>
                {th("name", "User")}
                {hasUsage && th("usage_count", usageLabel ?? "Usage")}
                {plain("Status")}
                {th("last_active_at", "Last active")}
                {th("created_at", "Joined")}
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && rows.length === 0 &&
                [0, 1, 2, 3].map((i) => (
                  <tr key={i}>
                    <td className="px-5 py-4" colSpan={hasUsage ? 6 : 5}><div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" /></td>
                  </tr>
                ))}
              {rows.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-semibold text-white">{initials(u.name)}</span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-gray-900">{u.name}</p>
                        <p className="truncate text-xs text-gray-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  {hasUsage && <td className="px-5 py-3.5 tabular-nums text-gray-700">{u.usage_count ?? "–"}</td>}
                  <td className="px-5 py-3.5">
                    {u.is_superadmin ? (
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-indigo-700">Owner</span>
                    ) : u.status === "suspended" ? (
                      <span className="rounded-full bg-red-50 ring-1 ring-inset ring-red-600/20 px-2.5 py-1 text-xs font-medium text-red-700">Suspended</span>
                    ) : (
                      <span className="rounded-full bg-emerald-50 ring-1 ring-inset ring-emerald-600/20 px-2.5 py-1 text-xs font-medium text-green-700">Active</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-gray-500">{ago(u.last_active_at)}</td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-gray-500">{fmtDate(u.created_at)}</td>
                  <td className="px-5 py-3.5">
                    {!u.is_superadmin && (
                      <div className="flex justify-end gap-1">
                        <button className={act} onClick={() => setAction({ kind: "revoke", user: u })}>Sign out</button>
                        {u.status === "suspended" ? (
                          <button className={act} onClick={() => setAction({ kind: "unsuspend", user: u })}>Reactivate</button>
                        ) : (
                          <button className={act} onClick={() => setAction({ kind: "suspend", user: u })}>Suspend</button>
                        )}
                        <button className={`${act} hover:!bg-red-50 hover:!text-red-700`} onClick={() => setAction({ kind: "delete", user: u })}>Delete</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && rows.length === 0 && <p className="px-5 py-12 text-center text-sm text-gray-500">No users match your filters.</p>}

        <div className="flex items-center justify-between gap-3 border-t border-gray-100 px-5 py-3 text-sm text-gray-500">
          <span>{meta.total ? `${meta.from}–${meta.to} of ${meta.total}` : "0 results"}</span>
          <div className="flex gap-2">
            <button className={btn} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <button className={btn} disabled={page >= meta.last} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </div>
      </section>

      {action && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4" onClick={() => !busy && setAction(null)}>
          <div role="dialog" aria-modal className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-gray-900">{COPY[action.kind].title(action.user)}</h3>
            <p className="mt-1.5 text-sm text-gray-500">{COPY[action.kind].body}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button className={btn} onClick={() => setAction(null)} disabled={busy}>Cancel</button>
              <button
                onClick={run}
                disabled={busy}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium text-white shadow-sm disabled:opacity-50 ${COPY[action.kind].danger ? "bg-red-600 hover:bg-red-700" : "bg-indigo-600 hover:bg-indigo-500"}`}
              >
                {busy ? "Working…" : COPY[action.kind].cta}
              </button>
            </div>
          </div>
        </div>
      )}
      {toast && <div role="status" className="fixed bottom-5 right-5 z-50 rounded-xl bg-gray-900 px-4 py-3 text-sm text-white shadow-lg">{toast}</div>}
    </div>
  );
}
