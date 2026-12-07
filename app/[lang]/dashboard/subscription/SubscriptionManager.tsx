"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Badge, statusTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorNote } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";

type Plan = {
    id: string;
    slug: string;
    name: string | null;
    description: string | null;
    price: { amount: number; currency: string };
    interval: string;
    active: boolean;
    features: { key: string; name: string; sortOrder: number }[];
};

type Summary = {
    state: "trial" | "active" | "expired" | "inactive";
    trialDaysLeft: number;
    plan: { slug: string; price: number; currency: string } | null;
    source: string | null;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
    history: { id: string; source: string | null; plan: { slug: string } | null; status: string; startsAt: string | null; endsAt: string | null }[];
};

export default function SubscriptionManager() {
    const t = useTranslations("dashboard.subscription");
    const locale = useLocale();

    const [summary, setSummary] = useState<Summary | null>(null);
    const [plans, setPlans] = useState<Plan[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [working, setWorking] = useState<string | null>(null);
    const [confirmCancel, setConfirmCancel] = useState(false);

    const load = useCallback(async () => {
        try {
            const [s, p] = await Promise.all([
                apiFetch("organization/subscription", { organization: true, showLoading: false }),
                apiFetch(`public/plans?locale=${encodeURIComponent(locale)}`, { auth: false, showLoading: false }),
            ]);
            if (!s.ok || !p.ok) throw new Error();
            setSummary(await s.json());
            setPlans(((await p.json()).data as Plan[]).filter((x) => x.active));
            setError(null);
        } catch {
            setError(t("loadError"));
        }
    }, [locale, t]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    const post = async (path: string, body?: unknown) => {
        const response = await apiFetch(`organization/subscription${path}`, {
            method: "POST",
            organization: true,
            showLoading: false,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body ?? {}),
        });
        if (!response.ok) {
            const err = (await response.json().catch(() => ({}))) as { message?: string };
            throw new Error(err.message ?? t("actionError"));
        }
        return response.json().catch(() => ({}));
    };

    const run = async (key: string, fn: () => Promise<void>) => {
        setWorking(key);
        setError(null);
        try {
            await fn();
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setWorking(null);
        }
    };

    const choose = (slug: string) =>
        run(slug, async () => {
            const result = (await post("", { plan: slug, locale })) as { checkout_url?: string };
            if (result.checkout_url) {
                window.location.assign(result.checkout_url);
                return;
            }
            await load();
        });

    const cancel = () =>
        run("cancel", async () => {
            await post("/cancel");
            setConfirmCancel(false);
            await load();
        });

    const resume = () =>
        run("resume", async () => {
            await post("/resume");
            await load();
        });

    const openPortal = () =>
        run("portal", async () => {
            const result = (await post("/portal", { locale })) as { url?: string };
            if (result.url) window.location.assign(result.url);
        });

    const hasStripeProfile = summary?.history.some((h) => h.source === "stripe") ?? false;

    const date = (raw: string | null) =>
        raw ? new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(raw)) : "—";

    const money = (amount: number, currency: string) =>
        new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount / 100);

    const currentSlug = summary?.plan?.slug ?? null;
    const stateTone = summary?.state === "active" ? "green" : summary?.state === "trial" ? "amber" : "red";

    return (
        <div className="space-y-6">
            <PageHeader title={t("title")} description={t("description")} />

            {error && <ErrorNote>{error}</ErrorNote>}

            <Card>
                {!summary ? (
                    <div className="h-16 animate-pulse rounded bg-gray-100" />
                ) : (
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium text-gray-500">{t("currentPlan")}</p>
                            <div className="mt-1 flex items-center gap-3">
                                <h2 className="text-xl font-semibold capitalize text-gray-900">
                                    {summary.plan ? summary.plan.slug : t(`state.${summary.state}`)}
                                </h2>
                                <Badge tone={stateTone}>{t(`state.${summary.state}`)}</Badge>
                            </div>
                            <p className="mt-1.5 text-sm text-gray-500">
                                {summary.state === "trial" && t("trialLeft", { days: summary.trialDaysLeft })}
                                {summary.state === "active" && summary.currentPeriodEnd &&
                                    (summary.cancelAtPeriodEnd
                                        ? t("endsOn", { date: date(summary.currentPeriodEnd) })
                                        : t("renewsOn", { date: date(summary.currentPeriodEnd) }))}
                                {summary.state === "expired" && t("expiredHint")}
                            </p>
                        </div>
                        {summary.state === "active" && summary.source === "stripe" && (
                            summary.cancelAtPeriodEnd ? (
                                <Button variant="primary" disabled={working === "resume"} onClick={resume}>{t("resume")}</Button>
                            ) : (
                                <Button disabled={working === "cancel"} onClick={() => setConfirmCancel(true)}>{t("cancel")}</Button>
                            )
                        )}
                    </div>
                )}
            </Card>

            <section>
                <h2 className="mb-4 text-lg font-semibold text-gray-900">{t("plans")}</h2>
                {!plans && !error && (
                    <div className="grid gap-6 md:grid-cols-3">
                        {[0, 1, 2].map((i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-gray-100" />)}
                    </div>
                )}
                {plans && (
                    <div className="grid gap-6 md:grid-cols-3">
                        {plans.map((plan) => {
                            const highlighted = plan.slug === "pro";
                            const isCurrent = plan.slug === currentSlug;
                            const features = [...plan.features].sort((a, b) => a.sortOrder - b.sortOrder);
                            return (
                                <div key={plan.id} className={`relative flex flex-col rounded-2xl border bg-white p-6 shadow-sm ${highlighted ? "border-gray-900" : "border-gray-200"}`}>
                                    {highlighted && (
                                        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gray-900 px-3 py-1 text-xs font-semibold text-white">{t("mostPopular")}</span>
                                    )}
                                    <h3 className="text-lg font-semibold text-gray-900">{plan.name ?? plan.slug}</h3>
                                    {plan.description && <p className="mt-2 min-h-12 text-sm leading-6 text-gray-600">{plan.description}</p>}
                                    <p className="mt-6">
                                        <span className="text-3xl font-bold text-gray-900">{money(plan.price.amount, plan.price.currency)}</span>
                                        <span className="ml-1 text-sm text-gray-500">/ {plan.interval === "month" ? t("month") : plan.interval}</span>
                                    </p>
                                    <Button
                                        variant={highlighted && !isCurrent ? "primary" : "secondary"}
                                        className="mt-6 w-full !py-3"
                                        disabled={isCurrent || plan.price.amount === 0 || working !== null}
                                        onClick={() => choose(plan.slug)}
                                    >
                                        {isCurrent ? t("currentPlan") : working === plan.slug ? t("redirecting") : currentSlug ? t("switch") : t("upgrade")}
                                    </Button>
                                    <div className="my-6 border-t border-gray-100" />
                                    <ul className="space-y-3">
                                        {features.map((f) => (
                                            <li key={f.key} className="flex items-start gap-3 text-sm text-gray-600">
                                                <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                                                {f.name}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {summary && summary.history.length > 0 && (
                <Card
                    title={t("history")}
                    flush
                    actions={hasStripeProfile ? (
                        <Button disabled={working !== null} onClick={openPortal}>
                            {working === "portal" ? t("redirecting") : t("managePayments")}
                        </Button>
                    ) : undefined}
                >
                    <ul className="divide-y divide-gray-100">
                        {summary.history.map((h) => (
                            <li key={h.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                                <span className="font-medium capitalize text-gray-900">{h.plan?.slug ?? "—"}</span>
                                <span className="text-gray-500">{date(h.startsAt)}{h.endsAt ? ` – ${date(h.endsAt)}` : ""}</span>
                                <Badge tone={statusTone(h.status)}>{h.status.replace("_", " ")}</Badge>
                            </li>
                        ))}
                    </ul>
                </Card>
            )}

            {confirmCancel && (
                <ConfirmDialog
                    title={t("cancelDialog.title")}
                    description={t("cancelDialog.description")}
                    confirmLabel={t("cancelDialog.confirm")}
                    cancelLabel={t("cancelDialog.keep")}
                    danger
                    busy={working === "cancel"}
                    onConfirm={cancel}
                    onCancel={() => setConfirmCancel(false)}
                />
            )}
        </div>
    );
}
