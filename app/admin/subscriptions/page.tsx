"use client";

import { useEffect, useState } from "react";
import { adminFetch, money, shortDate } from "@/lib/adminFetch";
import { Badge, statusTone } from "@/components/ui/Badge";
import { DataTable, ErrorNote, Pagination } from "@/components/ui/DataTable";
import { SearchInput, Select } from "@/components/ui/fields";
import { PageHeader } from "@/components/ui/PageHeader";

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
      <PageHeader
        title="Subscriptions"
        description={`${meta ? `${meta.total} in total. ` : ""}Grant or remove a plan manually from the organization page.`}
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput
          className="w-full sm:w-72"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search organization…"
          aria-label="Search organization"
        />
        <Select
          value={status}
          aria-label="Filter by status"
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s ? s.replace("_", " ") : "All statuses"}
            </option>
          ))}
        </Select>
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}

      <DataTable
        loading={loading}
        rows={rows}
        rowKey={(s) => s.id}
        empty="No subscriptions found."
        columns={[
          { header: "Organization", cell: (s) => <span className="font-medium text-gray-900">{s.organization?.name ?? "—"}</span> },
          { header: "Plan", cell: (s) => (s.plan ? <span className="capitalize">{s.plan.slug} · {money(s.plan.price, s.plan.currency)}</span> : "—") },
          { header: "Status", cell: (s) => <Badge tone={statusTone(s.status)}>{s.status.replace("_", " ")}{s.cancelAtPeriodEnd ? " · cancels" : ""}</Badge> },
          { header: "Source", cell: (s) => <span className="capitalize">{s.source ?? "—"}</span> },
          { header: "Renews / ends", cell: (s) => shortDate(s.currentPeriodEnd) },
          { header: "Started", cell: (s) => shortDate(s.startsAt) },
        ]}
      />

      {meta && <Pagination page={page} lastPage={meta.last_page} total={meta.total} onChange={setPage} />}
    </div>
  );
}
