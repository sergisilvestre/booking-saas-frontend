"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, CalendarClock, CalendarDays, Clock, Tags } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Badge, statusTone } from "@/components/ui/Badge";
import { Card, StatCard } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorNote } from "@/components/ui/DataTable";

type Upcoming = {
    id: string;
    startAt: string;
    status: string;
    customer: { name: string; email: string } | null;
    eventType: { name: string; durationMinutes: number } | null;
};

type DashboardData = {
    organization: { timezone: string };
    stats: {
        today: number;
        next7Days: number;
        pending: number;
        customers: number;
        activeEventTypes: number;
        revenueThisMonth: number;
    };
    upcoming: Upcoming[];
    billing: {
        state: "trial" | "active" | "expired" | "inactive";
        trialDaysLeft: number;
        plan: { slug: string } | null;
    };
};

export default function DashboardHome() {
    const t = useTranslations("dashboard");
    const locale = useLocale();
    const [data, setData] = useState<DashboardData | null>(null);
    const [error, setError] = useState(false);

    const load = useCallback(async () => {
        setError(false);
        try {
            const response = await apiFetch("organization/dashboard", {
                organization: true,
                showLoading: false,
            });
            if (!response.ok) throw new Error();
            setData(await response.json());
        } catch {
            setError(true);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    const base = `/${locale}/dashboard`;
    const s = data?.stats;
    const timezone = data?.organization.timezone;

    const formatWhen = (raw: string) => {
        // Backend returns the organization's local wall time ("Y-m-d H:i:s").
        const date = new Date(raw.replace(" ", "T"));
        return new Intl.DateTimeFormat(locale, {
            weekday: "short",
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
        }).format(date);
    };

    const money = (cents: number) =>
        new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(cents / 100);

    const cards = [
        { key: "today", value: s?.today },
        { key: "next7Days", value: s?.next7Days },
        { key: "pending", value: s?.pending },
        { key: "customers", value: s?.customers },
        { key: "activeEventTypes", value: s?.activeEventTypes },
    ] as const;

    const billing = data?.billing;

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold tracking-tight text-gray-900">{t("title")}</h2>
                <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
            </div>

            {error && (
                <ErrorNote>
                    <span className="flex items-center justify-between gap-3">
                        {t("home.loadError")}
                        <Button variant="secondary" onClick={load}>{t("home.retry")}</Button>
                    </span>
                </ErrorNote>
            )}

            {billing && (billing.state === "trial" || billing.state === "expired") && (
                <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4 ${billing.state === "trial" ? "border-amber-200 bg-amber-50" : "border-red-200 bg-red-50"}`}>
                    <p className={`text-sm font-medium ${billing.state === "trial" ? "text-amber-900" : "text-red-800"}`}>
                        {billing.state === "trial"
                            ? t("home.billing.trial", { days: billing.trialDaysLeft })
                            : t("home.billing.expired")}
                    </p>
                    <Link href={`${base}/subscription`} className="rounded-lg bg-gray-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-gray-800">
                        {billing.state === "trial" ? t("home.billing.trialCta") : t("home.billing.expiredCta")}
                    </Link>
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {cards.map((c) => (
                    <StatCard
                        key={c.key}
                        label={t(`home.stats.${c.key}`)}
                        note={t(`home.stats.${c.key}Note`)}
                        value={c.value}
                        loading={!data && !error}
                    />
                ))}
                <StatCard
                    label={t("home.stats.revenue")}
                    note={t("home.stats.revenueNote")}
                    value={s ? money(s.revenueThisMonth) : undefined}
                    loading={!data && !error}
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <Card
                    className="lg:col-span-2"
                    flush
                    title={t("home.upcoming.title")}
                    description={timezone ? `${t("home.upcoming.subtitle")} · ${timezone}` : t("home.upcoming.subtitle")}
                    actions={
                        <Link href={`${base}/bookings`} className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-gray-900">
                            {t("home.upcoming.viewAll")} <ArrowRight className="size-3.5" />
                        </Link>
                    }
                >
                    {!data && !error && (
                        <ul className="divide-y divide-gray-100">
                            {[0, 1, 2].map((i) => (
                                <li key={i} className="px-5 py-4"><div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" /></li>
                            ))}
                        </ul>
                    )}
                    {data && data.upcoming.length === 0 && <EmptyState message={t("home.upcoming.empty")} />}
                    {data && data.upcoming.length > 0 && (
                        <ul className="divide-y divide-gray-100">
                            {data.upcoming.map((b) => (
                                <li key={b.id} className="flex items-center gap-4 px-5 py-3.5">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
                                        <Clock className="size-4" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium text-gray-900">
                                            {b.customer?.name ?? t("home.upcoming.unknownCustomer")}
                                        </p>
                                        <p className="truncate text-xs text-gray-500">
                                            {b.eventType?.name} · {formatWhen(b.startAt)}
                                        </p>
                                    </div>
                                    <Badge tone={statusTone(b.status)}>
                                        {t.has(`home.status.${b.status}`) ? t(`home.status.${b.status}`) : b.status}
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>

                <Card title={t("home.quick.title")}>
                    <div className="space-y-2">
                        {[
                            { href: `${base}/event-types`, label: t("home.quick.newEventType"), icon: Tags },
                            { href: `${base}/availability`, label: t("home.quick.availability"), icon: CalendarClock },
                            { href: `${base}/calendar`, label: t("home.quick.calendar"), icon: CalendarDays },
                        ].map(({ href, label, icon: Icon }) => (
                            <Link key={href} href={href} className="group flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 transition hover:border-gray-300 hover:bg-gray-50">
                                <Icon className="size-4 text-gray-400 group-hover:text-gray-700" />
                                <span className="flex-1">{label}</span>
                                <ArrowRight className="size-3.5 text-gray-300 group-hover:text-gray-600" />
                            </Link>
                        ))}
                    </div>
                </Card>
            </div>
        </div>
    );
}
