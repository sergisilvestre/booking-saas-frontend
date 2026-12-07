"use client";

import { Search, Users } from "lucide-react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

type Customer = { id: string; name: string; email: string; phone: string | null; createdAt: string; bookingsCount: number };
type Meta = { current_page: number; last_page: number; total: number };

export default function CustomersPage() {
    const { lang } = useParams<{ lang: string }>();
    const t = useTranslations("dashboard.customers");
    const l = useTranslations("dashboard.lists");
    const [rows, setRows] = useState<Customer[]>([]);
    const [meta, setMeta] = useState<Meta | null>(null);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            const qs = new URLSearchParams({ per_page: "20", page: String(page) });
            if (search.trim()) qs.set("search", search.trim());
            apiFetch(`organization/customers?${qs}`)
                .then((r) => (r.ok ? r.json() : Promise.reject()))
                .then((r: { data: Customer[]; meta: Meta }) => {
                    setRows(r.data);
                    setMeta(r.meta);
                    setError(false);
                })
                .catch(() => setError(true))
                .finally(() => setLoading(false));
        }, 250);
        return () => clearTimeout(timer);
    }, [search, page]);

    const small = "rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50";
    const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

    return (
        <div>
            <div className="mb-6">
                <h2 className="text-2xl font-semibold tracking-tight text-gray-900">{t("title")}</h2>
                <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
            </div>

            <div className="relative mb-4 sm:w-80">
                <Search className="absolute left-3 top-3 size-4 text-gray-400" />
                <input
                    type="search"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                    }}
                    placeholder={l("csearch")}
                    className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
            </div>

            {error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{l("error")}</p>}

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                {loading ? (
                    <div className="space-y-3 p-5">{[0, 1, 2, 3].map((i) => <div key={i} className="h-5 animate-pulse rounded-md bg-gray-100" />)}</div>
                ) : rows.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <span className="flex size-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-400"><Users className="size-6" /></span>
                        <p className="mt-4 text-sm font-semibold text-gray-900">{t("empty.title")}</p>
                        <p className="mt-1 text-sm text-gray-500">{t("empty.description")}</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50/70">
                                <tr>
                                    {(["name", "phone", "bookings", "createdAt"] as const).map((c) => (
                                        <th key={c} className="whitespace-nowrap px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">{t(`list.columns.${c}`)}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {rows.map((c) => (
                                    <tr key={c.id} className="transition hover:bg-gray-50/60">
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-semibold text-white">{initials(c.name)}</span>
                                                <span>
                                                    <span className="block text-sm font-medium text-gray-900">{c.name}</span>
                                                    <span className="block text-xs text-gray-500">{c.email}</span>
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5 text-sm text-gray-700">{c.phone ?? l("noPhone")}</td>
                                        <td className="px-5 py-3.5 text-sm tabular-nums text-gray-700">{c.bookingsCount}</td>
                                        <td className="whitespace-nowrap px-5 py-3.5 text-sm text-gray-700">{new Date(c.createdAt).toLocaleDateString(lang, { dateStyle: "medium" })}</td>
                                    </tr>
                                ))}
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
