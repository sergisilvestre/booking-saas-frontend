"use client";

import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { adminFetch, shortDate } from "@/lib/adminFetch";

type Org = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  createdAt: string;
  owner: { name: string; email: string } | null;
  counts: { members: number; customers: number; bookings: number };
  billing: { state: string; plan: string | null; trialDaysLeft?: number };
};

const STATES = ["", "trial", "active", "expired", "inactive"];
const stateStyle: Record<string, string> = {
  active: "bg-green-50 text-green-700",
  trial: "bg-blue-50 text-blue-700",
  expired: "bg-amber-50 text-amber-700",
  inactive: "bg-gray-100 text-gray-600",
};

export function OrganizationsPage() {
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [state, setState] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      const qs = new URLSearchParams({ per_page: "100" });
      if (search.trim()) qs.set("search", search.trim());
      if (state) qs.set("state", state);
      adminFetch<{ data: Org[]; meta: { total: number } }>(`/organization?${qs}`)
        .then((r) => {
          setOrgs(r.data);
          setTotal(r.meta.total);
          setError(null);
        })
        .catch((e: Error) => setError(e.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [search, state, reload]);

  const refresh = useCallback(() => setReload((n) => n + 1), []);

  const act = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const grant = (o: Org) => {
    const plan = window.prompt("Plan to grant (basic / pro), or empty to remove the manual plan:", o.billing.plan ?? "pro");
    if (plan === null) return;
    act(() => adminFetch(`/organization/${o.id}/access`, { method: "PUT", body: { plan: plan.trim() || null } }));
  };

  const extendTrial = (o: Org) => {
    const days = Number(window.prompt("Extend the trial by how many days from today?", "14"));
    if (!days || days < 1) return;
    const until = new Date(Date.now() + days * 86_400_000).toISOString();
    act(() => adminFetch(`/organization/${o.id}/access`, { method: "PUT", body: { trial_ends_at: until } }));
  };

  const remove = (o: Org) => {
    const confirm = window.prompt(`This permanently deletes "${o.name}" and all its data.\nType its slug (${o.slug}) to confirm:`);
    if (confirm !== o.slug) return;
    act(() => adminFetch(`/organization/${o.id}`, { method: "DELETE", body: { confirm } }));
  };

  const btn = "rounded-md border border-gray-200 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50";

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Organizations</h1>
          <p className="mt-1 text-sm text-gray-500">{total} in total.</p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
        >
          <Plus className="h-4 w-4" /> New organization
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or slug…"
            className="w-64 rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select value={state} onChange={(e) => setState(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
          {STATES.map((s) => (
            <option key={s} value={s}>
              {s || "All states"}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mt-4 overflow-x-auto rounded-2xl border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 text-xs uppercase text-gray-500">
            <tr>
              {["Organization", "Owner", "State", "Plan", "Bookings", "Created", ""].map((h) => (
                <th key={h} className="px-4 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orgs.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3">
                  <Link href={`/admin/organizations/${o.id}`} className="font-medium text-gray-900 hover:underline">
                    {o.name}
                  </Link>
                  <p className="text-xs text-gray-500">{o.slug}</p>
                </td>
                <td className="px-4 py-3 text-gray-700">{o.owner?.email ?? "—"}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${stateStyle[o.billing.state] ?? "bg-gray-100 text-gray-600"}`}>
                    {o.billing.state}
                    {o.billing.state === "trial" && o.billing.trialDaysLeft !== undefined ? ` · ${o.billing.trialDaysLeft}d` : ""}
                  </span>
                </td>
                <td className="px-4 py-3 capitalize text-gray-700">{o.billing.plan ?? "—"}</td>
                <td className="px-4 py-3 text-gray-700">{o.counts.bookings}</td>
                <td className="px-4 py-3 text-gray-700">{shortDate(o.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <button className={btn} onClick={() => grant(o)}>
                      Plan
                    </button>
                    <button className={btn} onClick={() => extendTrial(o)}>
                      Trial
                    </button>
                    <button className={btn} onClick={() => act(() => adminFetch(`/organization/${o.id}/${o.isActive ? "deactivate" : "activate"}`, { method: "POST" }))}>
                      {o.isActive ? "Deactivate" : "Activate"}
                    </button>
                    <button className={`${btn} text-red-600`} onClick={() => remove(o)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!loading && orgs.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                  No organizations found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {creating && <CreateModal onClose={() => setCreating(false)} onCreated={() => (setCreating(false), refresh())} />}
    </div>
  );
}

function CreateModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ name: "", slug: "", owner_email: "", owner_name: "", timezone: "Europe/Madrid" });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminFetch("/organization", { method: "POST", body: form });
      onCreated();
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  const input = "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={submit} className="w-full max-w-md space-y-3 rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-gray-900">New organization</h2>
        <label className="block text-sm text-gray-700">
          Name
          <input required value={form.name} onChange={set("name")} className={input} />
        </label>
        <label className="block text-sm text-gray-700">
          Slug
          <input required value={form.slug} onChange={set("slug")} className={input} placeholder="my-business" />
        </label>
        <label className="block text-sm text-gray-700">
          Owner email
          <input required type="email" value={form.owner_email} onChange={set("owner_email")} className={input} />
        </label>
        <label className="block text-sm text-gray-700">
          Owner name
          <input value={form.owner_name} onChange={set("owner_name")} className={input} />
        </label>
        <label className="block text-sm text-gray-700">
          Time zone
          <input required value={form.timezone} onChange={set("timezone")} className={input} />
        </label>
        {error && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm">
            Cancel
          </button>
          <button disabled={saving} className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
            Create
          </button>
        </div>
      </form>
    </div>
  );
}
