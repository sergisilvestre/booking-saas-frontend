"use client";

import { Building2, CalendarCheck, CreditCard, Hourglass, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar, Badge, Card, Empty, PageHeader, Skeleton, Stat, toneOf } from "@/components/admin/ui";
import { adminFetch, money, shortDate } from "@/lib/adminFetch";

type Overview = {
  organizations: { total: number; trial: number; active: number; expired: number; inactive: number; newLast30Days: number };
  users: number;
  bookings: { total: number; last30Days: number };
  subscriptions: { active: number; monthlyRecurringRevenue: number };
  recentOrganizations: { id: string; name: string; slug: string; createdAt?: string; billing?: { state: string } }[];
};

const STATES = [
  ["active", "Paying", "bg-emerald-500"],
  ["trial", "On trial", "bg-sky-500"],
  ["expired", "Expired", "bg-amber-500"],
  ["inactive", "Inactive", "bg-gray-400"],
] as const;

export default function AdminDashboardPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<Overview>("/dashboard").then(setData).catch((e: Error) => setError(e.message));
  }, []);

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="How the platform is doing right now." />
      {error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {data ? (
          <>
            <Stat label="Organizations" value={data.organizations.total} hint={`+${data.organizations.newLast30Days} in 30 days`} icon={Building2} />
            <Stat label="On trial" value={data.organizations.trial} hint={`${data.organizations.expired} expired`} icon={Hourglass} tint="sky" />
            <Stat label="Monthly revenue" value={money(data.subscriptions.monthlyRecurringRevenue)} hint={`${data.subscriptions.active} paying`} icon={CreditCard} tint="emerald" />
            <Stat label="Bookings" value={data.bookings.total} hint={`${data.bookings.last30Days} in 30 days`} icon={CalendarCheck} tint="violet" />
            <Stat label="Users" value={data.users} icon={Users} tint="amber" />
          </>
        ) : (
          Array.from({ length: 5 }, (_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-gray-100" />)
        )}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">Recent organizations</h2>
            <Link href="/admin/organizations" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
              View all →
            </Link>
          </div>
          {!data ? (
            <Skeleton />
          ) : data.recentOrganizations.length === 0 ? (
            <Empty icon={Building2} title="No organizations yet" text="They show up here as soon as someone signs up." />
          ) : (
            <ul className="divide-y divide-gray-100">
              {data.recentOrganizations.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/organizations/${o.id}`} className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-gray-50">
                    <Avatar name={o.name} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-gray-900">{o.name}</span>
                      <span className="block truncate text-xs text-gray-500">
                        {o.slug} · {shortDate(o.createdAt)}
                      </span>
                    </span>
                    {o.billing && <Badge tone={toneOf(o.billing.state)}>{o.billing.state}</Badge>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">Organizations by state</h2>
          </div>
          {!data ? (
            <Skeleton />
          ) : (
            <div className="space-y-4 p-5">
              {STATES.map(([key, label, bar]) => {
                const n = data.organizations[key];
                const pct = data.organizations.total ? (n / data.organizations.total) * 100 : 0;
                return (
                  <div key={key}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="text-gray-600">{label}</span>
                      <span className="font-medium tabular-nums text-gray-900">{n}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
