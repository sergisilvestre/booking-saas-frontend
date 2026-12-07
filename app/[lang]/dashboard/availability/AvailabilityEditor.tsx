"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorNote } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";

type Range = { start: string; end: string };
type Week = Record<number, Range[]>; // 1 = Monday … 7 = Sunday
type Rule = { dayOfWeek: number; startTime: string; endTime: string };
type Exception = { id: string; date: string; startTime: string | null; endTime: string | null; reason: string | null };

const DAYS = [1, 2, 3, 4, 5, 6, 7];
const DAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const DEFAULT_RANGE: Range = { start: "09:00", end: "17:00" };

const input = "rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm text-gray-900 shadow-sm focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900";

const emptyWeek = (): Week => Object.fromEntries(DAYS.map((d) => [d, []])) as Week;

function toWeek(rules: Rule[]): Week {
    const week = emptyWeek();
    for (const r of rules) week[r.dayOfWeek]?.push({ start: r.startTime, end: r.endTime });
    return week;
}

/** Returns an error key when a day has an inverted or overlapping range. */
function validate(week: Week): "invalidRange" | "overlap" | null {
    for (const d of DAYS) {
        const sorted = [...week[d]].sort((a, b) => a.start.localeCompare(b.start));
        for (let i = 0; i < sorted.length; i++) {
            if (!sorted[i].start || !sorted[i].end || sorted[i].end <= sorted[i].start) return "invalidRange";
            if (i > 0 && sorted[i].start < sorted[i - 1].end) return "overlap";
        }
    }
    return null;
}

export default function AvailabilityEditor() {
    const t = useTranslations("dashboard.availability");
    const locale = useLocale();

    const [week, setWeek] = useState<Week | null>(null);
    const [saved, setSaved] = useState("");
    const [exceptions, setExceptions] = useState<Exception[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [justSaved, setJustSaved] = useState(false);

    const [exDate, setExDate] = useState("");
    const [exAllDay, setExAllDay] = useState(true);
    const [exStart, setExStart] = useState("09:00");
    const [exEnd, setExEnd] = useState("13:00");
    const [exReason, setExReason] = useState("");

    const load = useCallback(async () => {
        try {
            const response = await apiFetch("organization/availability", { organization: true, showLoading: false });
            if (!response.ok) throw new Error();
            const result = await response.json();
            const loaded = toWeek(result.data);
            setWeek(loaded);
            setSaved(JSON.stringify(loaded));
            setExceptions(result.exceptions);
            setError(null);
        } catch {
            setError(t("loadError"));
        }
    }, [t]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    const dirty = useMemo(() => week !== null && JSON.stringify(week) !== saved, [week, saved]);
    const problem = week ? validate(week) : null;

    const update = (day: number, ranges: Range[]) => {
        setJustSaved(false);
        setWeek((w) => (w ? { ...w, [day]: ranges } : w));
    };

    const save = async () => {
        if (!week || problem) return;
        setSaving(true);
        const rules = DAYS.flatMap((d) => week[d].map((r) => ({ day_of_week: d, start_time: r.start, end_time: r.end })));
        const response = await apiFetch("organization/availability/week", {
            method: "PUT",
            organization: true,
            showLoading: false,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ rules }),
        });
        setSaving(false);
        if (response.ok) {
            setSaved(JSON.stringify(week));
            setJustSaved(true);
            setError(null);
        } else {
            setError(t("saveError"));
        }
    };

    const addException = async (e: FormEvent) => {
        e.preventDefault();
        if (!exDate) return;
        const response = await apiFetch("organization/availability/exceptions", {
            method: "POST",
            organization: true,
            showLoading: false,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                date: exDate,
                reason: exReason.trim() || null,
                ...(exAllDay ? {} : { start_time: exStart, end_time: exEnd }),
            }),
        });
        if (!response.ok) {
            setError(t("saveError"));
            return;
        }
        setExDate("");
        setExReason("");
        setExAllDay(true);
        await load();
    };

    const removeException = async (id: string) => {
        const response = await apiFetch(`organization/availability/exceptions/${id}`, { method: "DELETE", organization: true, showLoading: false });
        if (response.ok) setExceptions((list) => list.filter((x) => x.id !== id));
        else setError(t("saveError"));
    };

    const formatDate = (iso: string) =>
        new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(new Date(`${iso}T00:00:00`));

    return (
        <div className="pb-24">
            <PageHeader title={t("title")} description={t("subtitle")} />

            {error && <ErrorNote>{error}</ErrorNote>}

            <Card title={t("weekly.title")} description={t("weekly.subtitle")} flush>
                {!week && !error && <div className="h-64 animate-pulse bg-gray-50" />}
                {week && (
                    <ul className="divide-y divide-gray-100">
                        {DAYS.map((d) => {
                            const ranges = week[d];
                            const open = ranges.length > 0;
                            return (
                                <li key={d} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start">
                                    <label className="flex w-44 shrink-0 cursor-pointer items-center gap-3 pt-1.5">
                                        <input
                                            type="checkbox"
                                            checked={open}
                                            onChange={(e) => update(d, e.target.checked ? [{ ...DEFAULT_RANGE }] : [])}
                                            className="size-4 rounded border-gray-300 accent-gray-900"
                                        />
                                        <span className="text-sm font-medium text-gray-900">{t(`days.${DAY_KEYS[d - 1]}`)}</span>
                                    </label>

                                    <div className="flex-1 space-y-2">
                                        {!open && <p className="pt-1.5 text-sm text-gray-400">{t("closed")}</p>}
                                        {ranges.map((r, i) => (
                                            <div key={i} className="flex items-center gap-2">
                                                <input
                                                    type="time"
                                                    value={r.start}
                                                    aria-label={t("from")}
                                                    onChange={(e) => update(d, ranges.map((x, j) => (j === i ? { ...x, start: e.target.value } : x)))}
                                                    className={input}
                                                />
                                                <span className="text-gray-400">–</span>
                                                <input
                                                    type="time"
                                                    value={r.end}
                                                    aria-label={t("to")}
                                                    onChange={(e) => update(d, ranges.map((x, j) => (j === i ? { ...x, end: e.target.value } : x)))}
                                                    className={input}
                                                />
                                                <button
                                                    type="button"
                                                    aria-label={t("actions.removeRange")}
                                                    onClick={() => update(d, ranges.filter((_, j) => j !== i))}
                                                    className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-red-600"
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            </div>
                                        ))}
                                        {open && (
                                            <button
                                                type="button"
                                                onClick={() => update(d, [...ranges, { start: ranges[ranges.length - 1]?.end ?? "09:00", end: "" }])}
                                                className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
                                            >
                                                <Plus className="size-3.5" /> {t("actions.addRange")}
                                            </button>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </Card>

            <div className="mt-6">
                <Card title={t("exceptions.title")} description={t("exceptions.subtitle")}>
                    <form onSubmit={addException} className="flex flex-wrap items-end gap-3 border-b border-gray-100 pb-5">
                        <label className="text-xs font-medium text-gray-600">
                            {t("exceptions.date")}
                            <input type="date" required value={exDate} onChange={(e) => setExDate(e.target.value)} className={`${input} mt-1 block`} />
                        </label>
                        <label className="flex items-center gap-2 pb-2 text-sm text-gray-700">
                            <input type="checkbox" checked={exAllDay} onChange={(e) => setExAllDay(e.target.checked)} className="size-4 rounded border-gray-300 accent-gray-900" />
                            {t("exceptions.allDay")}
                        </label>
                        {!exAllDay && (
                            <div className="flex items-center gap-2 pb-0.5">
                                <input type="time" required value={exStart} onChange={(e) => setExStart(e.target.value)} aria-label={t("from")} className={input} />
                                <span className="text-gray-400">–</span>
                                <input type="time" required value={exEnd} onChange={(e) => setExEnd(e.target.value)} aria-label={t("to")} className={input} />
                            </div>
                        )}
                        <label className="min-w-40 flex-1 text-xs font-medium text-gray-600">
                            {t("exceptions.reason")}
                            <input value={exReason} maxLength={255} onChange={(e) => setExReason(e.target.value)} className={`${input} mt-1 block w-full`} />
                        </label>
                        <Button type="submit" variant="primary">{t("actions.addException")}</Button>
                    </form>

                    {exceptions.length === 0 ? (
                        <EmptyState message={t("exceptions.empty")} />
                    ) : (
                        <ul className="divide-y divide-gray-100">
                            {exceptions.map((x) => (
                                <li key={x.id} className="flex items-center justify-between gap-3 py-3">
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-gray-900">{formatDate(x.date)}</p>
                                        <p className="truncate text-xs text-gray-500">
                                            {x.startTime && x.endTime ? `${x.startTime} – ${x.endTime}` : t("exceptions.closedAllDay")}
                                            {x.reason ? ` · ${x.reason}` : ""}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        aria-label={t("actions.removeException")}
                                        onClick={() => removeException(x.id)}
                                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-red-600"
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>

            {(dirty || justSaved) && (
                <div className="fixed inset-x-0 bottom-0 z-20 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur lg:left-64">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 sm:px-4 lg:px-8">
                        <p className={`text-sm ${problem ? "text-red-600" : "text-gray-600"}`} role="status">
                            {problem ? t(`validation.${problem}`) : dirty ? t("unsaved") : t("saved")}
                        </p>
                        {dirty && (
                            <div className="flex gap-2">
                                <Button onClick={load} disabled={saving}>{t("actions.discard")}</Button>
                                <Button variant="primary" onClick={save} disabled={saving || problem !== null}>{t("actions.save")}</Button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
