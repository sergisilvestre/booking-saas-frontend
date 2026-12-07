import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import Sidebar from "@/app/[lang]/dashboard/Sidebar";
import { CurrentUserProvider } from "@/components/providers/CurrentUserProvider";
import OnboardingGuard from "@/components/dashboard/onboarding/OnboardingGuard";
import SettingsWarnings from "@/components/dashboard/onboarding/SettingsWarnings";

type Props = {
    children: ReactNode;
    params: Promise<{
        lang: string;
    }>;
};

export default async function DashboardLayout({
    children,
    params,
}: Props) {
    const { lang } = await params;

    const t = await getTranslations({
        locale: lang,
        namespace: "dashboard",
    });

    return (
        <CurrentUserProvider>
            <OnboardingGuard lang={lang}>
                <div className="min-h-screen bg-gray-50 text-gray-900 antialiased">
                    <Sidebar lang={lang} />

                    <div className="pt-14 lg:pl-64 lg:pt-0">
                        <header className="hidden h-16 items-center justify-between border-b border-gray-200 bg-white px-8 lg:flex">
                            <h1 className="text-lg font-semibold text-gray-900">
                                {t("header.title")}
                            </h1>

                            <div className="text-sm text-gray-500">
                                {t("header.account")}
                            </div>
                        </header>

                        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:p-8">
                            <SettingsWarnings />
                            {children}
                        </main>
                    </div>
                </div>
            </OnboardingGuard>
        </CurrentUserProvider>
    );
}