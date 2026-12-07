"use client";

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
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { getOnboardingStatus } from "@/lib/onboarding";
import SidebarAccount from "@/app/[lang]/dashboard/SidebarAccount";

type Props = {
    lang: string;
    open?: boolean;
    onClose?: () => void;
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

export default function Sidebar({ lang: initialLang, open = false, onClose }: Props) {
    const params = useParams<{ lang: string }>();
    const pathname = usePathname();
    const t = useTranslations("dashboard.sidebar");

    const routeLang = params.lang;
    const lang = SUPPORTED_LANGUAGES.includes(routeLang)
        ? routeLang
        : initialLang;

    const { user, loadingUser } = useCurrentUser();

    const {
        emailNeedsValidation,
        organizationNeedsValidation,
    } = getOnboardingStatus(user);

    const navigation = [
        { key: "dashboard", href: `/${lang}/dashboard` },
        { key: "calendar", href: `/${lang}/dashboard/calendar` },
        { key: "bookings", href: `/${lang}/dashboard/bookings` },
        { key: "customers", href: `/${lang}/dashboard/customers` },
        { key: "eventTypes", href: `/${lang}/dashboard/event-types` },
        { key: "availability", href: `/${lang}/dashboard/availability` },
        { key: "billing", href: `/${lang}/dashboard/billing` },
        { key: "subscription", href: `/${lang}/dashboard/subscription` },
        { key: "settings", href: `/${lang}/dashboard/settings` },
    ];

    const onboardingIncomplete =
        loadingUser ||
        emailNeedsValidation ||
        organizationNeedsValidation;

    return (
        <aside
            key={lang}
            className={[
                "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-200 lg:translate-x-0",
                open ? "translate-x-0 shadow-xl" : "-translate-x-full",
            ].join(" ")}
        >
            <div className="border-b border-gray-200 px-5 py-4">
                <Link
                    href={`/${lang}/dashboard`}
                    className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-gray-900"
                >
                    <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-sm">
                        B
                    </span>
                    Booking
                </Link>
            </div>

            <nav className="flex-1 overflow-y-auto p-4">
                <ul className="space-y-1">
                    {navigation.map((item) => {
                        const Icon =
                            navigationIcons[
                                item.key as keyof typeof navigationIcons
                            ];

                        const isSettings = item.key === "settings";
                        const isDisabled =
                            onboardingIncomplete && !isSettings;

                        const isActive =
                            pathname === item.href ||
                            (item.key !== "dashboard" &&
                                pathname.startsWith(`${item.href}/`));

                        return (
                            <li key={item.key}>
                                <Link
                                    href={item.href}
                                    aria-disabled={isDisabled}
                                    tabIndex={isDisabled ? -1 : undefined}
                                    onClick={(event) => {
                                        if (isDisabled) {
                                            event.preventDefault();
                                            return;
                                        }
                                        onClose?.();
                                    }}
                                    className={[
                                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                                        isDisabled
                                            ? "cursor-not-allowed text-gray-500 opacity-60"
                                            : isActive
                                              ? "bg-indigo-50 font-medium text-indigo-700"
                                              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                                    ].join(" ")}
                                >
                                    <Icon className={`h-5 w-5 shrink-0 ${isActive && !isDisabled ? "text-indigo-600" : "text-gray-400"}`} />
                                    <span>{t(item.key)}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {(user?.is_super_admin || user?.role === "super-admin") && (
                <div className="border-t border-gray-200 p-4">
                    <Link
                        href="/admin"
                        className="flex items-center gap-3 rounded-lg bg-gray-900 px-3 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-gray-800"
                    >
                        <ShieldCheck className="h-5 w-5 shrink-0" />
                        <span>{t("adminPanel")}</span>
                    </Link>
                </div>
            )}

            <div className="border-t border-gray-200 p-4">
                <SidebarAccount lang={lang} />
            </div>
        </aside>
    );
}