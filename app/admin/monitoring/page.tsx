"use client";

import { ObserveHubMonitoring } from "@/components/admin/ObserveHubMonitoring";

export default function MonitoringPage() {
    return (
        <div>
            <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">Monitoring</h1>
            <ObserveHubMonitoring />
        </div>
    );
}
