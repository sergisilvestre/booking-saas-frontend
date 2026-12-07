import type { ReactNode } from "react";

const tones = {
  gray: "bg-gray-100 text-gray-700 ring-gray-200",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  red: "bg-red-50 text-red-700 ring-red-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  blue: "bg-blue-50 text-blue-700 ring-blue-200",
} as const;

export type Tone = keyof typeof tones;

export function Badge({ tone = "gray", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${tones[tone]}`}>{children}</span>;
}

/** Maps common status strings to a tone. */
export function statusTone(status: string): Tone {
  switch (status) {
    case "active": case "confirmed": case "paid": case "succeeded": return "green";
    case "past_due": case "failed": case "cancelled": case "canceled": return "red";
    case "pending": case "trialing": return "amber";
    default: return "gray";
  }
}
