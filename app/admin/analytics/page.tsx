"use client";

import { AnalyticsView } from "@/components/admin/views/AnalyticsView";
import { adminApi } from "@/lib/adminApi";

export default function AnalyticsPage() {
  return (
    <div>
      <div className="mx-auto max-w-6xl">
        <AnalyticsView api={adminApi} usersHref="/admin/users" />
      </div>
    </div>
  );
}
