"use client";

import { PageHeader } from "@/components/admin/ui";
import { ObserveHubMonitoring } from "@/components/admin/ObserveHubMonitoring";

export default function MonitoringPage() {
    return (
        <div>
            <PageHeader title="Monitoring" subtitle="Errors and performance from ObserveHub." />
            <ObserveHubMonitoring />
        </div>
    );
}
