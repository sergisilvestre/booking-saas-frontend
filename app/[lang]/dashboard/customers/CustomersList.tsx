"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { DataTable, ErrorNote, Pagination } from "@/components/ui/DataTable";
import { SearchInput } from "@/components/ui/fields";
import { PageHeader } from "@/components/ui/PageHeader";

type Customer = {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    createdAt: string | null;
    bookingsCount: number;
    lastBookingAt: string | null;
};

type Meta = { current_page: number; last_page: number; total: number };
type Draft = { id?: string; name: string; email: string; phone: string };

const field = "mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-normal text-gray-900 shadow-sm focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900";

export default function CustomersList() {
    const t = useTranslations("dashboard.customers");
    const locale = useLocale();

    const [rows, setRows] = useState<Customer[]>([]);
    const [meta, setMeta] = useState<Meta | null>(null);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [draft, setDraft] = useState<Draft | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        const qs = new URLSearchParams({ page: String(page), per_page: "20" });
        if (search.trim()) qs.set("search", search.trim());
        try {
            const response = await apiFetch(`organization/customers?${qs}`, { organization: true, showLoading: false });
            if (!response.ok) throw new Error();
            const result = await response.json();
            setRows(result.data);
            setMeta(result.meta);
            setError(null);
        } catch {
            setError(t("loadError"));
        } finally {
            setLoading(false);
        }
    }, [page, search, t]);

    useEffect(() => {
        const timer = setTimeout(() => void load(), 250);
        return () => clearTimeout(timer);
    }, [load]);

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        if (!draft) return;
        setSaving(true);
        setFormError(null);
        const response = await apiFetch(draft.id ? `organization/customers/${draft.id}` : "organization/customers", {
            method: draft.id ? "PUT" : "POST",
            organization: true,
            showLoading: false,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: draft.name.trim(), email: draft.email.trim(), phone: draft.phone.trim() || null }),
        });
        setSaving(false);
        if (response.ok) {
            setDraft(null);
            await load();
            return;
        }
        const body = (await response.json().catch(() => ({}))) as { errors?: Record<string, string[]> };
        setFormError(response.status === 422 && body.errors ? Object.values(body.errors)[0]?.[0] ?? t("form.error") : t("form.error"));
    };

    const formatDate = (raw: string | null) =>
        raw ? new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(new Date(raw.replace(" ", "T"))) : "—";

    const open = (c?: Customer) => {
        setFormError(null);
        setDraft(c ? { id: c.id, name: c.name, email: c.email, phone: c.phone ?? "" } : { name: "", email: "", phone: "" });
    };

    return (
        <div>
            <PageHeader
                title={t("title")}
                description={t("subtitle")}
                actions={<Button variant="primary" onClick={() => open()}>{t("actions.add")}</Button>}
            />

            <div className="mb-4">
                <SearchInput
                    className="w-full sm:w-80"
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    placeholder={t("search")}
                    aria-label={t("search")}
                />
            </div>

            {error && <ErrorNote>{error}</ErrorNote>}

            <DataTable
                loading={loading}
                rows={rows}
                rowKey={(c) => c.id}
                empty={search ? t("emptySearch") : t("empty.description")}
                columns={[
                    { header: t("list.columns.name"), cell: (c) => <span className="font-medium text-gray-900">{c.name}</span> },
                    { header: t("list.columns.email"), cell: (c) => c.email },
                    { header: t("list.columns.phone"), cell: (c) => c.phone ?? "—" },
                    { header: t("list.columns.bookings"), cell: (c) => <span className="tabular-nums">{c.bookingsCount}</span> },
                    { header: t("list.columns.lastBooking"), cell: (c) => formatDate(c.lastBookingAt) },
                    {
                        header: "",
                        className: "text-right",
                        cell: (c) => <Button variant="ghost" className="!px-2.5 !py-1 text-xs" onClick={() => open(c)}>{t("actions.edit")}</Button>,
                    },
                ]}
            />

            {meta && (
                <Pagination
                    page={page}
                    lastPage={meta.last_page}
                    total={meta.total}
                    onChange={setPage}
                    labels={{ previous: t("pagination.previous"), next: t("pagination.next"), results: t("pagination.results") }}
                />
            )}

            {draft && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={draft.id ? t("form.editTitle") : t("form.addTitle")}>
                    <button type="button" aria-label={t("form.cancel")} onClick={() => setDraft(null)} className="absolute inset-0 bg-gray-900/40" />
                    <form onSubmit={submit} className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <h2 className="text-lg font-semibold text-gray-900">{draft.id ? t("form.editTitle") : t("form.addTitle")}</h2>
                        <div className="mt-4 space-y-4">
                            <label className="block text-sm font-medium text-gray-700">
                                {t("list.columns.name")}
                                <input required maxLength={255} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={field} />
                            </label>
                            <label className="block text-sm font-medium text-gray-700">
                                {t("list.columns.email")}
                                <input required type="email" maxLength={255} value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} className={field} />
                            </label>
                            <label className="block text-sm font-medium text-gray-700">
                                {t("list.columns.phone")}
                                <input type="tel" maxLength={50} value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} className={field} />
                            </label>
                        </div>
                        {formError && <p role="alert" className="mt-4 text-sm text-red-600">{formError}</p>}
                        <div className="mt-6 flex justify-end gap-2">
                            <Button type="button" onClick={() => setDraft(null)} disabled={saving}>{t("form.cancel")}</Button>
                            <Button type="submit" variant="primary" disabled={saving}>{t("form.save")}</Button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
