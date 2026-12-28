"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { adminFetch, money, shortDate } from "@/lib/adminFetch";

type Row = Record<string, unknown>;

const TABS = [
  ["members", "Members"],
  ["event-types", "Event types"],
  ["bookings", "Bookings"],
  ["customers", "Customers"],
  ["payments", "Payments"],
  ["availability", "Availability"],
] as const;

type Detail = {
  name: string;
  slug: string;
  owner: { name: string; email: string } | null;
  counts: { members: number; eventTypes: number; customers: number; bookings: number };
  billing: { state: string; plan: string | null; trialDaysLeft?: number; canAcceptPayments: boolean };
  stripeChargesEnabled: boolean;
  timezone: string;
};

function cell(key: string, value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) return shortDate(value);
  if (typeof value === "number" && /amount|price|total/i.test(key)) return money(value);
  return String(value);
}

function Table({ rows }: { rows: Row[] }) {
  if (rows.length === 0) return <p className="p-8 text-center text-sm text-gray-500">Nothing here yet.</p>;
  const keys = Object.keys(rows[0]).filter((k) => k !== "id" && typeof rows[0][k] !== "object").slice(0, 8);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-200 text-xs uppercase text-gray-500">
          <tr>
            {keys.map((k) => (
              <th key={k} className="px-4 py-3 font-medium">
                {k.replace(/([A-Z])/g, " $1").replace(/_/g, " ")}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map((r, i) => (
            <tr key={String(r.id ?? i)}>
              {keys.map((k) => (
                <td key={k} className="px-4 py-3 text-gray-700">
                  {cell(k, r[k])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function OrganizationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<Detail | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("members");
  const [rows, setRows] = useState<{ tab: string; data: Row[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<Detail>(`/organization/${id}`).then(setDetail).catch((e: Error) => setError(e.message));
  }, [id]);

  useEffect(() => {
    adminFetch<{ data: Row[] }>(`/organization/${id}/${tab}`)
      .then((r) => setRows({ tab, data: r.data }))
      .catch((e: Error) => setError(e.message));
  }, [id, tab]);

  return (
    <div>
      <Link href="/admin/organizations" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900">
        <ArrowLeft className="h-4 w-4" /> Organizations
      </Link>

      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {detail && (
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">{detail.name}</h1>
          <p className="mt-1 text-sm text-gray-500">
            {detail.slug} · {detail.timezone} · owner {detail.owner?.email ?? "—"}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {detail.billing.state}
            {detail.billing.plan ? ` · plan ${detail.billing.plan}` : ""} · payments {detail.stripeChargesEnabled ? "enabled" : "not enabled"}
          </p>
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              tab === key ? "bg-gray-900 text-white" : "border border-gray-200 text-gray-700 hover:bg-gray-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white">
        {rows?.tab === tab ? <Table rows={rows.data} /> : <p className="p-8 text-center text-sm text-gray-500">Loading…</p>}
      </div>
    </div>
  );
}
