"use client";

import { CalendarClock, Search } from "lucide-react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

type Booking = {
    id: string;
    startAt: string;
    status: "pending" | "confirmed" | "cancelled" | "completed";
    timezone: string;
    customer?: { name: string; email: string } | null;
    eventType?: { name: string; durationMinutes: number } | null;
    payment?: { status: string; amount: number; currency: string } | null;
};
type Meta = { current_page: number; last_page: number; total: number };

const TONES: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
    confirmed: "bg-sky-50 text-sky-700 ring-sky-600/20",
    completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    cancelled: "bg-gray-100 text-gray-600 ring-gray-500/20",
};

type Filter = "all" | "upcoming" | "past";

export default function BookingsPage() {
    const { lang } = useParams<{ lang: string }>();
    const t = useTranslations("dashboard.bookings");
    const l = useTranslations("dashboard.lists");
    const [rows, setRows] = useState<Booking[]>([]);
    const [meta, setMeta] = useState<Meta | null>(null);
    const [filter, setFilter] = useState<Filter>("all");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [reload, setReload] = useState(0);

    useEffect(() => {
        const timer = setTimeout(() => {
            const qs = new URLSearchParams({ per_page: "20", page: String(page) });
            if (search.trim()) qs.set("search", search.trim());
            if (filter === "upcoming") qs.set("from", new Date().toISOString());
            if (filter === "past") qs.set("to", new Date().toISOString());
            apiFetch(`organization/bookings?${qs}`)
                .then((r) => (r.ok ? r.json() : Promise.reject()))
                .then((r: { data: Booking[]; meta: Meta }) => {
                    setRows(r.data);
                    setMeta(r.meta);
                    setError(false);
                })
                .catch(() => setError(true))
                .finally(() => setLoading(false));
        }, 250);
        return () => clearTimeout(timer);
    }, [filter, search, page, reload]);

    const act = useCallback(async (id: string, action: "confirm" | "cancel" | "complete") => {
        let body: string | undefined;
        if (action === "cancel") {
            const reason = window.prompt(l("act.cancelReason"));
            if (reason === null) return;
            body = JSON.stringify({ reason: reason || null });
        }
        const r = await apiFetch(`organization/bookings/${id}/${action}`, { method: "POST", body });
        if (r.ok) setReload((n) => n + 1);
        else setError(true);
    }, [l]);

    const pill = "rounded-lg px-4 py-2 text-sm font-medium transition";
    const small = "rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50";

    return (
        <div>
            <div className="mb-6">
                <h2 className="text-2xl font-semibold tracking-tight text-gray-900">{t("title")}</h2>
                <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
            </div>

            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="inline-flex gap-1 rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
                    {(["all", "upcoming", "past"] as const).map((f) => (
                        <button
                            key={f}
                            type="button"
                            onClick={() => {
                                setFilter(f);
                                setPage(1);
                            }}
                            className={`${pill} ${filter === f ? "bg-indigo-50 text-indigo-700" : "text-gray-600 hover:bg-gray-50"}`}
                        >
                            {t(`filters.${f}`)}
                        </button>
                    ))}
                </div>
                <div className="relative sm:w-72">
                    <Search className="absolute left-3 top-3 size-4 text-gray-400" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        placeholder={t("search")}
                        className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                    />
                </div>
            </div>

            {error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{l("error")}</p>}

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                {loading ? (
                    <div className="space-y-3 p-5">{[0, 1, 2, 3].map((i) => <div key={i} className="h-5 animate-pulse rounded-md bg-gray-100" />)}</div>
                ) : rows.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <span className="flex size-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-400"><CalendarClock className="size-6" /></span>
                        <p className="mt-4 text-sm font-semibold text-gray-900">{t("empty.title")}</p>
                        <p className="mt-1 text-sm text-gray-500">{t("empty.description")}</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50/70">
                                <tr>
                                    {(["customer", "event", "date", "status", "actions"] as const).map((c) => (
                                        <th key={c} className={`whitespace-nowrap px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 ${c === "actions" ? "text-right" : ""}`}>{t(`table.${c}`)}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {rows.map((b) => {
                                    const open = b.status === "pending" || b.status === "confirmed";
                                    return (
                                        <tr key={b.id} className="transition hover:bg-gray-50/60">
                                            <td className="px-5 py-3.5">
                                                <p className="text-sm font-medium text-gray-900">{b.customer?.name ?? "—"}</p>
                                                <p className="text-xs text-gray-500">{b.customer?.email}</p>
                                            </td>
                                            <td className="px-5 py-3.5 text-sm text-gray-700">
                                                {b.eventType?.name ?? "—"}
                                                {b.eventType && <span className="ml-1 text-xs text-gray-400">{b.eventType.durationMinutes} min</span>}
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-3.5 text-sm text-gray-700">
                                                {new Date(b.startAt.replace(" ", "T") + (b.startAt.includes("Z") || b.startAt.includes("+") ? "" : "Z")).toLocaleString(lang, { dateStyle: "medium", timeStyle: "short", timeZone: b.timezone })}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[b.status]}`}>{l(`status.${b.status}`)}</span>
                                                {b.payment?.status === "paid" && <span className="ml-2 text-xs text-emerald-600">{l("paid")}</span>}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <div className="flex justify-end gap-1.5 whitespace-nowrap">
                                                    {b.status === "pending" && <button className={small} onClick={() => act(b.id, "confirm")}>{l("act.confirm")}</button>}
                                                    {b.status === "confirmed" && <button className={small} onClick={() => act(b.id, "complete")}>{l("act.complete")}</button>}
                                                    {open && <button className={`${small} !text-red-600 hover:!bg-red-50`} onClick={() => act(b.id, "cancel")}>{l("act.cancel")}</button>}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
                {meta && meta.last_page > 1 && (
                    <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-sm text-gray-500">
                        <span>{l("page", { page: meta.current_page, last: meta.last_page })}</span>
                        <div className="flex gap-2">
                            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className={`${small} disabled:opacity-40`}>{l("prev")}</button>
                            <button disabled={page >= meta.last_page} onClick={() => setPage(page + 1)} className={`${small} disabled:opacity-40`}>{l("next")}</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
