"use client";

import { Check, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge, PageHeader, btnGhost } from "@/components/admin/ui";
import { adminFetch, money } from "@/lib/adminFetch";

type Plan = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  interval: string | null;
  isActive: boolean;
  stripePriceId: string | null;
  subscribers: number;
  features: { key: string | null; name: string }[];
};

export default function PlansPage() {
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<{ data: Plan[] }>("/plans")
      .then((r) => setPlans(r.data))
      .catch((e: Error) => setError(e.message));
  }, []);

  const toggle = async (plan: Plan) => {
    try {
      const updated = await adminFetch<Plan>(`/plans/${plan.id}`, {
        method: "PATCH",
        body: { is_active: !plan.isActive },
      });
      setPlans((list) => list?.map((p) => (p.id === plan.id ? updated : p)) ?? null);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div>
      <PageHeader title="Plans" subtitle="Prices and Stripe ids come from the seeder. Hide a plan to remove it from the pricing page." />
      {error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {!plans && !error && Array.from({ length: 2 }, (_, i) => <div key={i} className="h-96 animate-pulse rounded-2xl bg-gray-100" />)}
        {plans?.map((plan) => (
          <div
            key={plan.id}
            className={`flex flex-col rounded-2xl border bg-white p-6 shadow-sm transition hover:shadow-md ${plan.isActive ? "border-gray-200" : "border-dashed border-gray-300 opacity-75"}`}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-gray-900">{plan.name}</h2>
              <Badge tone={plan.isActive ? "green" : "gray"}>{plan.isActive ? "Active" : "Hidden"}</Badge>
            </div>
            <p className="mt-1 min-h-10 text-sm text-gray-500">{plan.description}</p>
            <p className="mt-4 text-4xl font-semibold tracking-tight text-gray-900">
              {money(plan.price, plan.currency)}
              <span className="text-sm font-normal text-gray-500"> / {plan.interval === "year" ? "year" : "month"}</span>
            </p>
            <ul className="mt-5 flex-1 space-y-2.5">
              {plan.features.map((f) => (
                <li key={f.name} className="flex items-center gap-2.5 text-sm text-gray-700">
                  <span className="flex size-5 items-center justify-center rounded-full bg-emerald-50">
                    <Check className="size-3 text-emerald-600" />
                  </span>
                  {f.name}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
              <span className="flex items-center gap-1.5 text-sm text-gray-500">
                <Users className="size-4" />
                {plan.subscribers}
                {plan.stripePriceId ? "" : " · not in Stripe"}
              </span>
              <button type="button" onClick={() => toggle(plan)} className={btnGhost}>
                {plan.isActive ? "Hide" : "Activate"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
