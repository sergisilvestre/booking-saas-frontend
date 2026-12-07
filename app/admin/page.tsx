"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminFetch, money, shortDate } from "@/lib/adminFetch";

type Overview = {
  organizations: { total: number; trial: number; active: number; expired: number; inactive: number; newLast30Days: number };
  users: number;
  bookings: { total: number; last30Days: number };
  subscriptions: { active: number; monthlyRecurringRevenue: number; byPlan: { plan?: string; slug?: string; count?: number }[] };
  recentOrganizations: { id: string; name: string; slug: string; createdAt?: string; billing?: { state: string } }[];
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<Overview>("/dashboard").then(setData).catch((e: Error) => setError(e.message));
  }, []);

  const cards = data
    ? [
        ["Organizations", data.organizations.total, `${data.organizations.newLast30Days} new in 30 days`],
        ["On trial", data.organizations.trial, `${data.organizations.expired} expired`],
        ["Paying", data.subscriptions.active, `MRR ${money(data.subscriptions.monthlyRecurringRevenue)}`],
        ["Bookings", data.bookings.total, `${data.bookings.last30Days} in 30 days`],
        ["Users", data.users, ""],
      ]
    : [];

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">Dashboard</h1>
      <p className="mt-1 text-sm text-gray-500">Platform overview.</p>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {!data && !error && <p className="mt-6 text-sm text-gray-500">Loading…</p>}

      {data && (
        <>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
            {cards.map(([label, value, hint]) => (
              <div key={String(label)} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">{label}</p>
                <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
                <p className="mt-1 text-xs text-gray-500">{hint}</p>
              </div>
            ))}
          </div>

          <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-900">Recent organizations</h2>
              <Link href="/admin/organizations" className="text-sm font-medium text-indigo-600 hover:underline">
                View all
              </Link>
            </div>
            {data.recentOrganizations.length === 0 ? (
              <p className="text-sm text-gray-500">No organizations yet.</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {data.recentOrganizations.map((o) => (
                  <li key={o.id} className="flex items-center justify-between py-3 text-sm">
                    <span className="font-medium text-gray-900">{o.name}</span>
                    <span className="text-gray-500">
                      {o.billing?.state ?? ""} · {shortDate(o.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
