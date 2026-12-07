import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import DashboardFrame from "@/app/[lang]/dashboard/DashboardFrame";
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
                <DashboardFrame lang={lang} title={t("header.title")} account={t("header.account")}>
                    <SettingsWarnings />
                    {children}
                </DashboardFrame>
            </OnboardingGuard>
        </CurrentUserProvider>
    );
}