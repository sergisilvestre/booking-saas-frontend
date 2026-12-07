"use client";

import { Building2, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Avatar, Badge, Card, Empty, PageHeader, Skeleton, btnGhost, btnPrimary, inputCls, td, th, toneOf } from "@/components/admin/ui";
import { adminFetch, shortDate } from "@/lib/adminFetch";

type Org = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  createdAt: string;
  owner: { name: string; email: string } | null;
  counts: { members: number; customers: number; bookings: number };
  billing: { state: string; plan: { slug: string } | null; trialDaysLeft?: number };
};

const STATES = ["", "trial", "active", "expired", "inactive"];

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
    const plan = window.prompt("Plan to grant (basic / pro), or empty to remove the manual plan:", o.billing.plan?.slug ?? "pro");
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

  const btn = btnGhost;

  return (
    <div>
      <PageHeader
        title="Organizations"
        subtitle={`${total} in total.`}
        actions={
          <button type="button" onClick={() => setCreating(true)} className={btnPrimary}>
            <Plus className="size-4" /> New organization
          </button>
        }
      />

      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 p-4">
          <div className="relative min-w-56 flex-1">
            <Search className="absolute left-3 top-3 size-4 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or slug…" className={`${inputCls} w-full pl-9`} />
          </div>
          <select value={state} onChange={(e) => setState(e.target.value)} className={inputCls}>
            {STATES.map((s) => (
              <option key={s} value={s}>
                {s || "All states"}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="m-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {loading ? (
          <Skeleton rows={5} />
        ) : orgs.length === 0 ? (
          <Empty icon={Building2} title="No organizations found" text="Try another search, or create one." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50/70">
                <tr>
                  {["Organization", "Owner", "State", "Plan", "Bookings", "Created", ""].map((h) => (
                    <th key={h} className={th}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orgs.map((o) => (
                  <tr key={o.id} className="transition hover:bg-gray-50/60">
                    <td className={td}>
                      <Link href={`/admin/organizations/${o.id}`} className="flex items-center gap-3">
                        <Avatar name={o.name} />
                        <span>
                          <span className="block whitespace-nowrap font-medium text-gray-900 hover:text-indigo-600">{o.name}</span>
                          <span className="block text-xs text-gray-500">{o.slug}</span>
                        </span>
                      </Link>
                    </td>
                    <td className={td}>{o.owner?.email ?? "—"}</td>
                    <td className={td}>
                      <Badge tone={toneOf(o.billing.state)}>
                        {o.billing.state}
                        {o.billing.state === "trial" && o.billing.trialDaysLeft !== undefined ? ` · ${o.billing.trialDaysLeft}d` : ""}
                      </Badge>
                    </td>
                    <td className={`${td} capitalize`}>{o.billing.plan?.slug ?? "—"}</td>
                    <td className={`${td} tabular-nums`}>{o.counts.bookings}</td>
                    <td className={`${td} whitespace-nowrap`}>{shortDate(o.createdAt)}</td>
                    <td className={td}>
                      <div className="flex justify-end gap-1.5 whitespace-nowrap">
                        <button className={btn} onClick={() => grant(o)}>
                          Plan
                        </button>
                        <button className={btn} onClick={() => extendTrial(o)}>
                          Trial
                        </button>
                        <button className={btn} onClick={() => act(() => adminFetch(`/organization/${o.id}/${o.isActive ? "deactivate" : "activate"}`, { method: "POST" }))}>
                          {o.isActive ? "Deactivate" : "Activate"}
                        </button>
                        <button className={`${btn} !text-red-600 hover:!bg-red-50`} onClick={() => remove(o)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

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

  const input = `${inputCls} mt-1 w-full`;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-sm">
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
          <button type="button" onClick={onClose} className={`${btnGhost} !px-4 !py-2.5 !text-sm`}>
            Cancel
          </button>
          <button disabled={saving} className={btnPrimary}>
            Create
          </button>
        </div>
      </form>
    </div>
  );
}
