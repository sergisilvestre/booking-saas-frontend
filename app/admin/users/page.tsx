"use client";

import { UsersView } from "@/components/admin/views/UsersView";
import { adminApi } from "@/lib/adminApi";

export default function UsersPage() {
  return (
    <div>
      <div className="mx-auto max-w-6xl">
        <UsersView api={adminApi} usageLabel="Organizations" />
      </div>
    </div>
  );
}
