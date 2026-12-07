"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { apiFetch } from "@/lib/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Badge, statusTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable, ErrorNote, Pagination } from "@/components/ui/DataTable";
import { SearchInput, Select } from "@/components/ui/fields";
import { PageHeader } from "@/components/ui/PageHeader";

type Booking = {
    id: string;
    startAt: string;
    status: string;
    customer: { name: string; email: string } | null;
    eventType: { name: string; durationMinutes: number } | null;
};

type Meta = { current_page: number; last_page: number; total: number };
type Range = "all" | "upcoming" | "past";
type Action = "confirm" | "complete" | "cancel";

const STATUSES = ["pending", "confirmed", "completed", "cancelled"];

/** Current wall-clock time in the organization's timezone, as the API stores it. */
function nowIn(timezone: string): string {
    return new Intl.DateTimeFormat("sv-SE", {
        timeZone: timezone,
        dateStyle: "short",
        timeStyle: "medium",
    }).format(new Date());
}

export default function BookingsList() {
    const t = useTranslations("dashboard");
    const locale = useLocale();
    const { user } = useCurrentUser();
    // /auth/me returns the organization timezone; the shared type only declares name and slug.
    const timezone = (user?.organization as { timezone?: string } | null | undefined)?.timezone ?? "UTC";

    const [rows, setRows] = useState<Booking[]>([]);
    const [meta, setMeta] = useState<Meta | null>(null);
    const [range, setRange] = useState<Range>("all");
    const [status, setStatus] = useState("");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState<{ id: string; action: Action } | null>(null);
    const [reason, setReason] = useState("");
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        const qs = new URLSearchParams({ page: String(page), per_page: "20" });
        if (status) qs.set("status", status);
        if (search.trim()) qs.set("search", search.trim());
        if (range === "upcoming") qs.set("from", nowIn(timezone));
        if (range === "past") qs.set("to", nowIn(timezone));

        try {
            const response = await apiFetch(`organization/bookings?${qs}`, { organization: true, showLoading: false });
            if (!response.ok) throw new Error();
            const result = await response.json();
            setRows(result.data);
            setMeta(result.meta);
            setError(null);
        } catch {
            setError(t("bookings.loadError"));
        } finally {
            setLoading(false);
        }
    }, [page, status, search, range, timezone, t]);

    useEffect(() => {
        const timer = setTimeout(() => void load(), 250);
        return () => clearTimeout(timer);
    }, [load]);

    const run = async () => {
        if (!pending) return;
        setBusy(true);
        try {
            const response = await apiFetch(`organization/bookings/${pending.id}/${pending.action}`, {
                method: "POST",
                organization: true,
                showLoading: false,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(pending.action === "cancel" && reason.trim() ? { reason: reason.trim() } : {}),
            });
            if (!response.ok) {
                const body = (await response.json().catch(() => ({}))) as { message?: string };
                throw new Error(body.message ?? t("bookings.actionError"));
            }
            setPending(null);
            setReason("");
            await load();
        } catch (e) {
            setError((e as Error).message);
            setPending(null);
        } finally {
            setBusy(false);
        }
    };

    const formatWhen = (raw: string) =>
        new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
            .format(new Date(raw.replace(" ", "T")));

    const actionsFor = (b: Booking): Action[] =>
        b.status === "pending" ? ["confirm", "cancel"] : b.status === "confirmed" ? ["complete", "cancel"] : [];

    const ranges: Range[] = ["all", "upcoming", "past"];

    return (
        <div>
            <PageHeader
                title={t("bookings.title")}
                description={t("bookings.subtitle")}
                actions={
                    <Link href={`/${locale}/dashboard/calendar`} className="rounded-lg bg-gray-900 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-gray-800">
                        {t("bookings.createBooking")}
                    </Link>
                }
            />

            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="inline-flex gap-1 rounded-xl bg-gray-100 p-1" role="tablist">
                    {ranges.map((r) => (
                        <button
                            key={r}
                            type="button"
                            role="tab"
                            aria-selected={range === r}
                            onClick={() => { setRange(r); setPage(1); }}
                            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${range === r ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
                        >
                            {t(`bookings.filters.${r}`)}
                        </button>
                    ))}
                </div>
                <div className="flex flex-wrap gap-3">
                    <SearchInput
                        className="w-full sm:w-64"
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        placeholder={t("bookings.search")}
                        aria-label={t("bookings.search")}
                    />
                    <Select value={status} aria-label={t("bookings.table.status")} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
                        <option value="">{t("bookings.allStatuses")}</option>
                        {STATUSES.map((s) => <option key={s} value={s}>{t(`home.status.${s}`)}</option>)}
                    </Select>
                </div>
            </div>

            {error && <ErrorNote>{error}</ErrorNote>}

            <DataTable
                loading={loading}
                rows={rows}
                rowKey={(b) => b.id}
                empty={t("bookings.empty.description")}
                columns={[
                    {
                        header: t("bookings.table.customer"),
                        cell: (b) => (
                            <div>
                                <p className="font-medium text-gray-900">{b.customer?.name ?? "—"}</p>
                                <p className="text-xs text-gray-500">{b.customer?.email}</p>
                            </div>
                        ),
                    },
                    { header: t("bookings.table.event"), cell: (b) => b.eventType ? `${b.eventType.name} · ${b.eventType.durationMinutes} min` : "—" },
                    { header: t("bookings.table.date"), cell: (b) => <span className="whitespace-nowrap">{formatWhen(b.startAt)}</span> },
                    { header: t("bookings.table.status"), cell: (b) => <Badge tone={statusTone(b.status)}>{t.has(`home.status.${b.status}`) ? t(`home.status.${b.status}`) : b.status}</Badge> },
                    {
                        header: t("bookings.table.actions"),
                        className: "text-right",
                        cell: (b) => (
                            <div className="flex justify-end gap-1.5">
                                {actionsFor(b).map((a) => (
                                    <Button key={a} variant={a === "cancel" ? "ghost" : "secondary"} className="!px-2.5 !py-1 text-xs" onClick={() => setPending({ id: b.id, action: a })}>
                                        {t(`bookings.actions.${a}`)}
                                    </Button>
                                ))}
                            </div>
                        ),
                    },
                ]}
            />

            {meta && (
                <Pagination
                    page={page}
                    lastPage={meta.last_page}
                    total={meta.total}
                    onChange={setPage}
                    labels={{ previous: t("bookings.pagination.previous"), next: t("bookings.pagination.next"), results: t("bookings.pagination.results") }}
                />
            )}

            {pending && (
                <ConfirmDialog
                    title={t(`bookings.dialog.${pending.action}.title`)}
                    description={t(`bookings.dialog.${pending.action}.description`)}
                    confirmLabel={t(`bookings.dialog.${pending.action}.confirm`)}
                    cancelLabel={t("bookings.dialog.back")}
                    danger={pending.action === "cancel"}
                    busy={busy}
                    onConfirm={run}
                    onCancel={() => { setPending(null); setReason(""); }}
                >
                    {pending.action === "cancel" && (
                        <label className="block text-sm font-medium text-gray-700">
                            {t("bookings.dialog.reason")}
                            <input
                                value={reason}
                                maxLength={255}
                                onChange={(e) => setReason(e.target.value)}
                                className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-normal focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
                            />
                        </label>
                    )}
                </ConfirmDialog>
            )}
        </div>
    );
}
