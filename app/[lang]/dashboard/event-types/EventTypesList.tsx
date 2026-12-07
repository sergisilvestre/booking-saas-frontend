"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Clock, Tags } from "lucide-react";
import { apiFetch } from "@/lib/api";
import CreateEventTypeButton, { type EditableEventType } from "@/components/dashboard/event-types/CreateEventTypeButton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorNote } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";

type EventType = EditableEventType;

export default function EventTypesList() {
    const t = useTranslations("dashboard.eventTypes");
    const locale = useLocale();
    const [items, setItems] = useState<EventType[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [toDelete, setToDelete] = useState<EventType | null>(null);
    const [toEdit, setToEdit] = useState<EventType | null>(null);
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        try {
            const response = await apiFetch("organization/event-types", { organization: true, showLoading: false });
            if (!response.ok) throw new Error();
            setItems((await response.json()).data);
            setError(null);
        } catch {
            setError(t("loadError"));
        }
    }, [t]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    const toggle = async (item: EventType) => {
        const response = await apiFetch(`organization/event-types/${item.id}`, {
            method: "PUT",
            organization: true,
            showLoading: false,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isActive: !item.isActive }),
        });
        if (response.ok) await load();
        else setError(t("actionError"));
    };

    const remove = async () => {
        if (!toDelete) return;
        setBusy(true);
        const response = await apiFetch(`organization/event-types/${toDelete.id}`, { method: "DELETE", organization: true, showLoading: false });
        setBusy(false);
        setToDelete(null);
        if (response.ok) await load();
        else setError(t("actionError"));
    };

    const price = (item: EventType) =>
        item.priceAmount > 0
            ? new Intl.NumberFormat(locale, { style: "currency", currency: item.currency ?? "EUR" }).format(item.priceAmount / 100)
            : t("free");

    return (
        <div>
            <PageHeader title={t("title")} description={t("subtitle")} actions={<CreateEventTypeButton onCreated={load} />} />

            {error && <ErrorNote>{error}</ErrorNote>}

            {!items && !error && (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {[0, 1, 2].map((i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-gray-100" />)}
                </div>
            )}

            {items && items.length === 0 && (
                <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <EmptyState message={`${t("empty.title")} — ${t("empty.description")}`} action={<CreateEventTypeButton onCreated={load} />} />
                </div>
            )}

            {items && items.length > 0 && (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => (
                        <article key={item.id} className={`flex flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md ${item.isActive ? "" : "opacity-75"}`}>
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500"><Tags className="size-4" /></span>
                                    <h3 className="truncate font-semibold text-gray-900">{item.name}</h3>
                                </div>
                                <Badge tone={item.isActive ? "green" : "gray"}>{item.isActive ? t("active") : t("inactive")}</Badge>
                            </div>
                            {item.description && <p className="mt-3 line-clamp-2 text-sm text-gray-500">{item.description}</p>}
                            <div className="mt-4 flex items-center gap-4 text-sm text-gray-600">
                                <span className="flex items-center gap-1.5"><Clock className="size-3.5 text-gray-400" />{t("minutes", { count: item.durationMinutes })}</span>
                                <span className="font-medium text-gray-900">{price(item)}</span>
                            </div>
                            <div className="mt-auto flex justify-end gap-2 border-t border-gray-100 pt-4 mt-5">
                                <Button variant="secondary" className="!px-3 !py-1.5" onClick={() => setToEdit(item)}>{t("edit")}</Button>
                                <Button variant="secondary" className="!px-3 !py-1.5" onClick={() => toggle(item)}>{item.isActive ? t("deactivate") : t("activate")}</Button>
                                <Button variant="ghost" className="!px-3 !py-1.5 text-red-600 hover:!bg-red-50" onClick={() => setToDelete(item)}>{t("delete")}</Button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {toEdit && (
                <CreateEventTypeButton
                    key={toEdit.id}
                    editing={toEdit}
                    onClose={() => setToEdit(null)}
                    onCreated={load}
                />
            )}

            {toDelete && (
                <ConfirmDialog
                    title={t("deleteDialog.title", { name: toDelete.name })}
                    description={t("deleteDialog.description")}
                    confirmLabel={t("deleteDialog.confirm")}
                    cancelLabel={t("deleteDialog.cancel")}
                    danger
                    busy={busy}
                    onConfirm={remove}
                    onCancel={() => setToDelete(null)}
                />
            )}
        </div>
    );
}
