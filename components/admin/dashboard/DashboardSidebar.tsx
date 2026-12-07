"use client";

import { useState } from "react";
import { USER_LANGUAGE_STORAGE_KEY } from "@/lib/storage-keys";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    Activity,
    BarChart3,
    ArrowLeft,
    Building2,
    CreditCard,
    LayoutDashboard,
    ArrowLeftRight,
    LogOut,
    Menu,
    Tags,
    Users,
    X,
    type LucideIcon,
} from "lucide-react";

type Item = { label: string; href: string; icon: LucideIcon };

const sections: { title: string; items: Item[] }[] = [
    {
        title: "Overview",
        items: [
            { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
            { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
        ],
    },
    {
        title: "Manage",
        items: [
            { label: "Organizations", href: "/admin/organizations", icon: Building2 },
            { label: "Users", href: "/admin/users", icon: Users },
            { label: "Plans", href: "/admin/plans", icon: Tags },
            { label: "Subscriptions", href: "/admin/subscriptions", icon: CreditCard },
        ],
    },
    {
        title: "System",
        items: [
            { label: "Monitoring", href: "/admin/monitoring", icon: Activity },
        ],
    },
];

export default function DashboardSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const [open, setOpen] = useState(false);

    const isActive = (href: string) =>
        href === "/admin"
            ? pathname === "/admin"
            : pathname === href || pathname.startsWith(`${href}/`);

    const handleLogout = async () => {
        try {
            const token = localStorage.getItem("token");

            if (token) {
                await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/auth/logout`,
                    {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${token}`,
                            Accept: "application/json",
                        },
                    }
                );
            }
        } finally {
            localStorage.removeItem("token");
            router.push("/admin/login");
            router.refresh();
        }
    };

    const goToApp = () => {
        const stored = localStorage.getItem(USER_LANGUAGE_STORAGE_KEY);
        const lang = stored && ["es", "ca", "en"].includes(stored) ? stored : "es";
        router.push(`/${lang}/dashboard`);
    };

    const brand = (
        <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-gray-900 text-sm font-bold text-white">
                B
            </span>
            <span className="text-base font-semibold tracking-tight text-gray-900">
                Booking
            </span>
            <span className="rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                Admin
            </span>
        </Link>
    );

    const nav = (
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4" aria-label="Admin">
            <Link
                href="/en/dashboard/settings"
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
            >
                <ArrowLeft className="size-4 shrink-0" />
                Back to app
            </Link>
            {sections.map((section) => (
                <div key={section.title}>
                    <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                        {section.title}
                    </p>
                    <div className="space-y-0.5">
                        {section.items.map(({ label, href, icon: Icon }) => {
                            const active = isActive(href);
                            return (
                                <Link
                                    key={href}
                                    href={href}
                                    onClick={() => setOpen(false)}
                                    aria-current={active ? "page" : undefined}
                                    className={[
                                        "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900",
                                        active
                                            ? "bg-gray-900 text-white shadow-sm"
                                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                                    ].join(" ")}
                                >
                                    <Icon
                                        className={[
                                            "size-4 shrink-0",
                                            active ? "text-white" : "text-gray-400 group-hover:text-gray-700",
                                        ].join(" ")}
                                    />
                                    {label}
                                </Link>
                            );
                        })}
                    </div>
                </div>
            ))}
        </nav>
    );

    const logout = (
        <div className="space-y-1 border-t border-gray-200 p-3">
            <button
                type="button"
                onClick={goToApp}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
            >
                <ArrowLeftRight className="size-4 shrink-0 text-gray-400" />
                Back to app
            </button>
            <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-gray-600 transition-colors hover:bg-red-50 hover:text-red-700"
            >
                <LogOut className="size-4 shrink-0" />
                Sign out
            </button>
        </div>
    );

    return (
        <>
            {/* Desktop sidebar */}
            <aside className="hidden w-64 shrink-0 border-r border-gray-200 bg-white lg:block">
                <div className="sticky top-0 flex h-screen flex-col">
                    <div className="flex h-16 items-center border-b border-gray-200 px-5">
                        {brand}
                    </div>
                    {nav}
                    {logout}
                </div>
            </aside>

            {/* Mobile top bar */}
            <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-gray-200 bg-white/90 px-4 backdrop-blur lg:hidden">
                {brand}
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    aria-label="Open menu"
                    className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"
                >
                    <Menu className="size-5" />
                </button>
            </header>

            {/* Mobile drawer */}
            {open && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <button
                        type="button"
                        aria-label="Close menu"
                        onClick={() => setOpen(false)}
                        className="absolute inset-0 bg-gray-900/40"
                    />
                    <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-white shadow-xl">
                        <div className="flex h-14 items-center justify-between border-b border-gray-200 px-4">
                            {brand}
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="Close menu"
                                className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"
                            >
                                <X className="size-5" />
                            </button>
                        </div>
                        {nav}
                        {logout}
                    </div>
                </div>
            )}
        </>
    );
}
