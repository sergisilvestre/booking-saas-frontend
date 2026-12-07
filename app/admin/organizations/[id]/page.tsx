"use client";

import { ArrowLeft, Inbox } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar, Badge, Card, Empty, Skeleton, td, th, toneOf } from "@/components/admin/ui";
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
  billing: { state: string; plan: { slug: string } | null; trialDaysLeft?: number; canAcceptPayments: boolean };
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
  if (rows.length === 0) return <Empty icon={Inbox} title="Nothing here yet" />;
  const keys = Object.keys(rows[0]).filter((k) => k !== "id" && typeof rows[0][k] !== "object").slice(0, 8);
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50/70">
          <tr>
            {keys.map((k) => (
              <th key={k} className={th}>
                {k.replace(/([A-Z])/g, " $1").replace(/_/g, " ")}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map((r, i) => (
            <tr key={String(r.id ?? i)}>
              {keys.map((k) => (
                <td key={k} className={td}>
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

  const stat = (label: string, value: number) => (
    <div className="rounded-xl bg-gray-50 px-4 py-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-xl font-semibold tabular-nums text-gray-900">{value}</p>
    </div>
  );

  return (
    <div>
      <Link href="/admin/organizations" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900">
        <ArrowLeft className="size-4" /> Organizations
      </Link>

      {error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <Card className="mb-6">
        {!detail ? (
          <Skeleton rows={3} />
        ) : (
          <div className="p-6">
            <div className="flex flex-wrap items-start gap-4">
              <Avatar name={detail.name} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-semibold tracking-tight text-gray-900">{detail.name}</h1>
                  <Badge tone={toneOf(detail.billing.state)}>{detail.billing.state}</Badge>
                  {detail.billing.plan && <Badge tone="blue">{detail.billing.plan.slug}</Badge>}
                  <Badge tone={detail.stripeChargesEnabled ? "green" : "gray"}>payments {detail.stripeChargesEnabled ? "on" : "off"}</Badge>
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  {detail.slug} · {detail.timezone} · owner {detail.owner?.email ?? "—"}
                </p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stat("Members", detail.counts.members)}
              {stat("Event types", detail.counts.eventTypes)}
              {stat("Customers", detail.counts.customers)}
              {stat("Bookings", detail.counts.bookings)}
            </div>
          </div>
        )}
      </Card>

      <div className="mb-4 inline-flex max-w-full gap-1 overflow-x-auto rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${tab === key ? "bg-indigo-50 text-indigo-700" : "text-gray-600 hover:bg-gray-50"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <Card>{rows?.tab === tab ? <Table rows={rows.data} /> : <Skeleton rows={4} />}</Card>
    </div>
  );
}
