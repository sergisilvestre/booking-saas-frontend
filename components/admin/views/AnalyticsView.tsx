"use client";

import { useEffect, useState } from "react";
import type { AdminApi, AdminStats } from "@/components/admin-kit/types";
import { fmtDate, initials } from "@/components/admin-kit/format";

/** Platform dashboard: KPI cards, 30-day sign-ups chart and top users. */
export function AnalyticsView({ api, usersHref }: { api: AdminApi; usersHref: string }) {
  const [s, setS] = useState<AdminStats | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.stats().then(setS).catch(() => setError(true));
  }, [api]);

  const label = s?.usage_label ?? "items";
  const cards = [
    { label: "Total users", value: s?.users, note: s ? `+${s.new_30d} in the last 30 days` : "" },
    { label: "New this week", value: s?.new_7d, note: "last 7 days" },
    { label: "Active this week", value: s?.active_7d, note: s && s.users ? `${Math.round((s.active_7d / s.users) * 100)}% of users` : "" },
    { label: `Total ${label}`, value: s?.usage_total ?? undefined, note: s?.suspended ? `${s.suspended} suspended account${s.suspended === 1 ? "" : "s"}` : "" },
  ];

  const max = Math.max(1, ...(s?.signups.map((d) => d.count) ?? [1]));
  const W = 600, H = 160, gap = 6, bw = (W - gap * 29) / 30;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">Platform activity at a glance.</p>
        </div>
        <a href={usersHref} className="rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50">Manage users</a>
      </div>

      {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">Could not load the statistics.</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{c.label}</p>
            {s ? <p className="mt-2 text-3xl font-semibold tabular-nums text-gray-900">{c.value ?? "–"}</p> : <div className="mt-3 h-8 w-16 animate-pulse rounded bg-gray-100" />}
            <p className="mt-1 text-xs text-gray-500">{c.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">New sign-ups</h2>
            <span className="text-xs text-gray-500">Last 30 days</span>
          </div>
          <div className="p-5">
            <svg viewBox={`0 0 ${W} ${H + 20}`} className="h-48 w-full" role="img" aria-label="Sign-ups per day">
              {[0, 0.5, 1].map((t) => (
                <line key={t} x1="0" x2={W} y1={H - t * H} y2={H - t * H} stroke="#e5e7eb" strokeDasharray="3 4" />
              ))}
              {s?.signups.map((d, i) => {
                const h = Math.max(d.count ? 4 : 2, (d.count / max) * (H - 6));
                return (
                  <rect key={d.date} x={i * (bw + gap)} y={H - h} width={bw} height={h} rx="3" fill="#6366f1" className="text-gray-900 hover:opacity-70" opacity={d.count ? 1 : 0.15}>
                    <title>{`${fmtDate(d.date)}: ${d.count} sign-up${d.count === 1 ? "" : "s"}`}</title>
                  </rect>
                );
              })}
              {s && (
                <>
                  <text x="0" y={H + 15} fontSize="10" fill="#6b7280">{fmtDate(s.signups[0].date)}</text>
                  <text x={W} y={H + 15} fontSize="10" fill="#6b7280" textAnchor="end">Today</text>
                </>
              )}
            </svg>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">{s?.top_users.some((u) => u.usage_count !== null) ? `Top users by ${label}` : "Latest users"}</h2>
          </div>
          <ul className="divide-y divide-gray-100">
            {s?.top_users.map((u) => (
              <li key={u.id} className="flex items-center gap-3 px-5 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-semibold text-white">{initials(u.name)}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900">{u.name}</p>
                  <p className="truncate text-xs text-gray-500">{u.email}</p>
                </div>
                {u.usage_count !== null && <span className="text-sm tabular-nums text-gray-700">{u.usage_count}</span>}
              </li>
            ))}
            {s && s.top_users.length === 0 && <li className="px-5 py-8 text-center text-sm text-gray-500">No data yet.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
