"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { adminFetch, money } from "@/lib/adminFetch";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ErrorNote } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";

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
      <PageHeader
        title="Plans"
        description="Prices and Stripe ids are defined in the seeder. Here you can turn a plan on or off on the pricing page."
      />

      {error && <ErrorNote>{error}</ErrorNote>}
      {!plans && !error && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => <div key={i} className="h-72 animate-pulse rounded-2xl bg-gray-100" />)}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {plans?.map((plan) => (
          <div key={plan.id} className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold text-gray-900">{plan.name}</h2>
              <Badge tone={plan.isActive ? "green" : "gray"}>{plan.isActive ? "Active" : "Hidden"}</Badge>
            </div>
            <p className="mt-1 text-sm text-gray-500">{plan.description}</p>
            <p className="mt-4 text-3xl font-semibold text-gray-900">
              {money(plan.price, plan.currency)}
              <span className="text-sm font-normal text-gray-500">/{plan.interval === "year" ? "yr" : "mo"}</span>
            </p>
            <ul className="mt-4 flex-1 space-y-2">
              {plan.features.map((f) => (
                <li key={f.name} className="flex items-center gap-2 text-sm text-gray-700">
                  <Check className="h-4 w-4 text-green-600" />
                  {f.name}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4 text-sm">
              <span className="text-gray-500">
                {plan.subscribers} subscriber{plan.subscribers === 1 ? "" : "s"}
                {plan.stripePriceId ? "" : " · not in Stripe"}
              </span>
              <Button onClick={() => toggle(plan)}>{plan.isActive ? "Hide" : "Activate"}</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
