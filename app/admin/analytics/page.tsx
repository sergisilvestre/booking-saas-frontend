"use client";

import { DashboardView } from "@/components/admin-kit/DashboardView";
import { adminApi } from "@/lib/adminApi";

export default function AnalyticsPage() {
  return (
    <div>
      <div className="mx-auto max-w-6xl">
        <DashboardView api={adminApi} usersHref="/admin/users" />
      </div>
    </div>
  );
}
