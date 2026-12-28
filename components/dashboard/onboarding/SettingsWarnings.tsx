"use client";

import { useEffect } from "react";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { syncStripeAccount } from "@/services/stripe-onboarding";
import { getOnboardingStatus } from "@/lib/onboarding";
import OrganizationWarning from "./OrganizationWarning";
import StripeWarning from "./StripeWarning";


export default function SettingsWarnings() {
    const { user, loadingUser, reloadUser } = useCurrentUser();

    // Back from the Stripe onboarding (?stripe=done|refresh): refresh the
    // account state now instead of waiting for the hourly sync.
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);

        if (!params.get("stripe")) {
            return;
        }

        window.history.replaceState(null, "", window.location.pathname);
        syncStripeAccount()
            .then(() => reloadUser())
            .catch((error) => console.error("Stripe sync error:", error));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const {
        organizationNeedsValidation,
        paymentsNeedActivation,
    } = getOnboardingStatus(user);

    if (loadingUser) {
        return null;
    }

    if (
        !organizationNeedsValidation &&
        !paymentsNeedActivation
    ) {
        return null;
    }

    return (
        <div className="mb-6 space-y-3">
            {organizationNeedsValidation && (
                <OrganizationWarning />
            )}

            {paymentsNeedActivation && (
                <StripeWarning />
            )}
        </div>
    );
}
