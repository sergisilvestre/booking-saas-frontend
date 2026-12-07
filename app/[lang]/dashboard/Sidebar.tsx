"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import {
    CalendarDays,
    CalendarClock,
    CreditCard,
    LayoutDashboard,
    Users,
    Settings,
    Tags,
    Wallet,
    Clock,
    ShieldCheck,
    Menu,
    X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { getOnboardingStatus } from "@/lib/onboarding";
import SidebarAccount from "@/app/[lang]/dashboard/SidebarAccount";

type Props = {
    lang: string;
};

const navigationIcons = {
    availability: Clock,
    billing: Wallet,
    bookings: CalendarClock,
    calendar: CalendarDays,
    customers: Users,
    dashboard: LayoutDashboard,
    eventTypes: Tags,
    settings: Settings,
    subscription: CreditCard,
};

const SUPPORTED_LANGUAGES = ["es", "ca", "en"];

const groups = [
    { key: "main", items: ["dashboard", "calendar", "bookings"] },
    { key: "manage", items: ["eventTypes", "availability", "customers"] },
    { key: "account", items: ["subscription", "settings"] },
] as const;

const hrefs: Record<string, string> = {
    dashboard: "",
    calendar: "/calendar",
    bookings: "/bookings",
    eventTypes: "/event-types",
    availability: "/availability",
    customers: "/customers",
    subscription: "/subscription",
    billing: "/billing",
    settings: "/settings",
};

export default function Sidebar({ lang: initialLang }: Props) {
    const params = useParams<{ lang: string }>();
    const pathname = usePathname();
    const t = useTranslations("dashboard.sidebar");
    const [open, setOpen] = useState(false);

    const routeLang = params.lang;
    const lang = SUPPORTED_LANGUAGES.includes(routeLang)
        ? routeLang
        : initialLang;

    const { user, loadingUser } = useCurrentUser();

    const {
        emailNeedsValidation,
        organizationNeedsValidation,
    } = getOnboardingStatus(user);

    const onboardingIncomplete =
        loadingUser ||
        emailNeedsValidation ||
        organizationNeedsValidation;

    const brand = (
        <Link
            href={`/${lang}/dashboard`}
            className="flex items-center gap-2.5"
        >
            <span className="flex size-8 items-center justify-center rounded-lg bg-gray-900 text-sm font-bold text-white">
                B
            </span>
            <span className="text-lg font-semibold tracking-tight text-gray-900">
                Booking
            </span>
        </Link>
    );

    const nav = (
        <nav
            className="flex-1 space-y-6 overflow-y-auto px-3 py-4"
            aria-label={t("label")}
        >
            {groups.map((group) => (
                <div key={group.key}>
                    <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                        {t(`groups.${group.key}`)}
                    </p>

                    <ul className="space-y-0.5">
                        {group.items.map((key) => {
                            const Icon =
                                navigationIcons[
                                    key as keyof typeof navigationIcons
                                ];
                            const href = `/${lang}/dashboard${hrefs[key]}`;
                            const isDisabled =
                                onboardingIncomplete && key !== "settings";
                            const isActive =
                                pathname === href ||
                                (key !== "dashboard" &&
                                    pathname.startsWith(`${href}/`));

                            return (
                                <li key={key}>
                                    <Link
                                        href={href}
                                        aria-disabled={isDisabled}
                                        aria-current={isActive ? "page" : undefined}
                                        tabIndex={isDisabled ? -1 : undefined}
                                        onClick={(event) => {
                                            if (isDisabled) {
                                                event.preventDefault();
                                                return;
                                            }
                                            setOpen(false);
                                        }}
                                        className={[
                                            "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900",
                                            isDisabled
                                                ? "cursor-not-allowed text-gray-500 opacity-60"
                                                : isActive
                                                  ? "bg-gray-900 text-white shadow-sm"
                                                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                                        ].join(" ")}
                                    >
                                        <Icon
                                            className={[
                                                "size-4 shrink-0",
                                                isActive
                                                    ? "text-white"
                                                    : "text-gray-400 group-hover:text-gray-700",
                                            ].join(" ")}
                                        />
                                        <span>{t(key)}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
        </nav>
    );

    const footer = (
        <>
            {(user?.is_super_admin || user?.role === "super-admin") && (
                <div className="border-t border-gray-200 p-3">
                    <Link
                        href="/admin"
                        className="flex items-center gap-3 rounded-lg bg-gray-900 px-3 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-gray-800"
                    >
                        <ShieldCheck className="size-4 shrink-0" />
                        <span>{t("adminPanel")}</span>
                    </Link>
                </div>
            )}

            <div className="border-t border-gray-200 p-4">
                <SidebarAccount lang={lang} />
            </div>
        </>
    );

    return (
        <>
            <aside
                key={lang}
                className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-gray-200 bg-white lg:flex"
            >
                <div className="flex h-16 items-center border-b border-gray-200 px-5">
                    {brand}
                </div>
                {nav}
                {footer}
            </aside>

            <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-gray-200 bg-white/90 px-4 backdrop-blur lg:hidden">
                {brand}
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    aria-label={t("openMenu")}
                    className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"
                >
                    <Menu className="size-5" />
                </button>
            </header>

            {open && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <button
                        type="button"
                        aria-label={t("closeMenu")}
                        onClick={() => setOpen(false)}
                        className="absolute inset-0 bg-gray-900/40"
                    />
                    <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-white shadow-xl">
                        <div className="flex h-14 items-center justify-between border-b border-gray-200 px-4">
                            {brand}
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label={t("closeMenu")}
                                className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"
                            >
                                <X className="size-5" />
                            </button>
                        </div>
                        {nav}
                        {footer}
                    </div>
                </div>
            )}
        </>
    );
}
