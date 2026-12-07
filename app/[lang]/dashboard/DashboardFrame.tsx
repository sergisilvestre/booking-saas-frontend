"use client";

import { useState, type ReactNode } from "react";
import { Menu } from "lucide-react";
import Sidebar from "@/app/[lang]/dashboard/Sidebar";
import { useCurrentUser } from "@/hooks/useCurrentUser";

type Props = {
    lang: string;
    title: string;
    account: string;
    children: ReactNode;
};

/** Page frame: sidebar (a drawer on mobile), top bar and content area. */
export default function DashboardFrame({ lang, title, account, children }: Props) {
    const [open, setOpen] = useState(false);
    const { user } = useCurrentUser();
    const organization = (user as { organization?: { name?: string } } | null)?.organization?.name;

    return (
        <div className="min-h-screen bg-gray-50">
            <Sidebar lang={lang} open={open} onClose={() => setOpen(false)} />

            {open && (
                <button
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setOpen(false)}
                    className="fixed inset-0 z-30 bg-gray-900/40 lg:hidden"
                />
            )}

            <div className="lg:pl-64">
                <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-200 bg-white/80 px-4 backdrop-blur sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            aria-label="Open menu"
                            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
                        >
                            <Menu className="size-5" />
                        </button>
                        <h1 className="text-base font-semibold text-gray-900">{organization ?? title}</h1>
                    </div>
                    <span className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-600">{account}</span>
                </header>

                <main className="p-4 sm:p-6 lg:p-8">{children}</main>
            </div>
        </div>
    );
}
