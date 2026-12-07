"use client";

import { CreditCard, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge, Card, Empty, PageHeader, Skeleton, btnGhost, inputCls, td, th, toneOf } from "@/components/admin/ui";
import { adminFetch, money, shortDate } from "@/lib/adminFetch";

type Subscription = {
  id: string;
  status: string;
  source: string | null;
  currentPeriodEnd: string | null;
  startsAt: string | null;
  cancelAtPeriodEnd: boolean;
  plan: { slug: string; price: number; currency: string } | null;
  organization: { id: string; name: string; slug: string } | null;
};

type Meta = { current_page: number; last_page: number; total: number };

const STATUSES = ["", "active", "past_due", "cancelled"];

export default function SubscriptionsPage() {
  const [rows, setRows] = useState<Subscription[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const qs = new URLSearchParams({ page: String(page) });
      if (search.trim()) qs.set("search", search.trim());
      if (status) qs.set("status", status);
      adminFetch<{ data: Subscription[]; meta: Meta }>(`/subscriptions?${qs}`)
        .then((r) => {
          setRows(r.data);
          setMeta(r.meta);
          setError(null);
        })
        .catch((e: Error) => setError(e.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [search, status, page]);

  return (
    <div>
      <PageHeader title="Subscriptions" subtitle={`${meta ? `${meta.total} in total. ` : ""}Grant or remove a plan manually from Organizations.`} />

      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 p-4">
          <div className="relative min-w-56 flex-1">
            <Search className="absolute left-3 top-3 size-4 text-gray-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search organization…"
              className={`${inputCls} w-full pl-9`}
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className={inputCls}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s ? s.replace("_", " ") : "All statuses"}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="m-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {loading ? (
          <Skeleton rows={5} />
        ) : rows.length === 0 ? (
          <Empty icon={CreditCard} title="No subscriptions" text="Try another search or status." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50/70">
                <tr>
                  {["Organization", "Plan", "Status", "Source", "Renews / ends", "Started"].map((h) => (
                    <th key={h} className={th}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((s) => (
                  <tr key={s.id} className="transition hover:bg-gray-50/60">
                    <td className={`${td} font-medium text-gray-900`}>{s.organization?.name ?? "—"}</td>
                    <td className={`${td} capitalize`}>{s.plan ? `${s.plan.slug} · ${money(s.plan.price, s.plan.currency)}` : "—"}</td>
                    <td className={td}>
                      <Badge tone={toneOf(s.status)}>{s.status.replace("_", " ")}</Badge>
                      {s.cancelAtPeriodEnd && <span className="ml-2 text-xs text-gray-500">cancels at period end</span>}
                    </td>
                    <td className={`${td} capitalize`}>{s.source ?? "—"}</td>
                    <td className={td}>{shortDate(s.currentPeriodEnd)}</td>
                    <td className={td}>{shortDate(s.startsAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta && meta.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-sm text-gray-500">
            <span>
              Page {meta.current_page} of {meta.last_page}
            </span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className={`${btnGhost} disabled:opacity-40`}>
                Previous
              </button>
              <button disabled={page >= meta.last_page} onClick={() => setPage(page + 1)} className={`${btnGhost} disabled:opacity-40`}>
                Next
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
