"use client";

import { CalendarCheck, CalendarClock, Clock, Euro, Hourglass, Tags, Users } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState, type ComponentType } from "react";
import { apiFetch } from "@/lib/api";

type Upcoming = { id: string; startsAt?: string; start?: string; customerName?: string; eventTypeName?: string; status?: string };
type Overview = {
    stats: { today: number; next7Days: number; pending: number; customers: number; activeEventTypes: number; revenueThisMonth: number };
    upcoming: Upcoming[];
    billing: { onTrial: boolean; trialDaysLeft: number | null };
};

const TINTS = {
    indigo: "bg-indigo-50 text-indigo-600",
    sky: "bg-sky-50 text-sky-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    violet: "bg-violet-50 text-violet-600",
} as const;

export default function DashboardPage() {
    const { lang } = useParams<{ lang: string }>();
    const t = useTranslations("dashboard");
    const h = useTranslations("dashboard.home");
    const [data, setData] = useState<Overview | null>(null);

    useEffect(() => {
        apiFetch("organization/dashboard")
            .then((r) => (r.ok ? r.json() : null))
            .then(setData)
            .catch(() => setData(null));
    }, []);

    const stat = (label: string, value: string | number | undefined, Icon: ComponentType<{ className?: string }>, tint: keyof typeof TINTS) => (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{label}</p>
                <span className={`flex size-9 items-center justify-center rounded-xl ${TINTS[tint]}`}>
                    <Icon className="size-[18px]" />
                </span>
            </div>
            {value === undefined ? (
                <div className="mt-3 h-8 w-16 animate-pulse rounded-md bg-gray-100" />
            ) : (
                <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-gray-900">{value}</p>
            )}
        </div>
    );

    const s = data?.stats;
    const quick = [
        { href: `/${lang}/dashboard/event-types`, label: h("qEventTypes"), icon: Tags },
        { href: `/${lang}/dashboard/availability`, label: h("qAvailability"), icon: Clock },
        { href: `/${lang}/dashboard/calendar`, label: h("qCalendar"), icon: CalendarClock },
    ];

    return (
        <div>
            <div className="mb-8">
                <h2 className="text-2xl font-semibold tracking-tight text-gray-900">{t("title")}</h2>
                <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
                {data?.billing.onTrial && data.billing.trialDaysLeft !== null && (
                    <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                        <Hourglass className="size-3.5" />
                        {h("trialLeft", { days: data.billing.trialDaysLeft })}
                    </p>
                )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stat(h("today"), s?.today, CalendarCheck, "indigo")}
                {stat(h("next7Days"), s?.next7Days, CalendarClock, "sky")}
                {stat(h("pending"), s?.pending, Hourglass, "amber")}
                {stat(h("revenue"), s === undefined ? undefined : `${s.revenueThisMonth.toFixed(2)} €`, Euro, "emerald")}
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
                <section className="rounded-2xl border border-gray-200 bg-white shadow-sm lg:col-span-2">
                    <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                        <h3 className="font-semibold text-gray-900">{h("upcomingTitle")}</h3>
                        <Link href={`/${lang}/dashboard/bookings`} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                            {h("viewAll")} →
                        </Link>
                    </div>
                    {data && data.upcoming.length === 0 ? (
                        <div className="flex flex-col items-center px-6 py-12 text-center">
                            <span className="flex size-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                                <CalendarClock className="size-6" />
                            </span>
                            <p className="mt-3 text-sm text-gray-500">{h("upcomingEmpty")}</p>
                        </div>
                    ) : (
                        <ul className="divide-y divide-gray-100">
                            {data?.upcoming.map((b) => (
                                <li key={b.id} className="flex items-center justify-between px-5 py-3.5 text-sm">
                                    <span className="font-medium text-gray-900">{b.customerName ?? b.eventTypeName ?? b.id}</span>
                                    <span className="text-gray-500">{new Date(b.startsAt ?? b.start ?? "").toLocaleString(lang, { dateStyle: "medium", timeStyle: "short" })}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-100 px-5 py-4">
                        <h3 className="font-semibold text-gray-900">{h("quick")}</h3>
                    </div>
                    <div className="space-y-1 p-3">
                        {quick.map(({ href, label, icon: Icon }) => (
                            <Link key={href} href={href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-indigo-50 hover:text-indigo-700">
                                <span className="flex size-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                                    <Icon className="size-4" />
                                </span>
                                {label}
                            </Link>
                        ))}
                        <p className="flex items-center gap-2 px-3 pt-2 text-xs text-gray-400">
                            <Users className="size-3.5" /> {s?.customers ?? 0} · <Tags className="size-3.5" /> {s?.activeEventTypes ?? 0}
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
}
