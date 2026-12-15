"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "";
const ENDPOINT = `${API.replace(/\/+$/, "").replace(/\/api$/, "")}/api/visits`;

/** Anonymous page-view beacon: sent when the browser is idle, never blocks rendering. No cookies or ids. */
export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !API || !pathname) return;
    if (navigator.doNotTrack === "1") return;

    const send = () => {
      try {
        const body = JSON.stringify({ path: pathname });
        if (!navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: "text/plain" }))) {
          void fetch(ENDPOINT, { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {});
        }
      } catch {
        // Analytics must never break the app.
      }
    };

    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(send, { timeout: 4000 });
    else setTimeout(send, 2000);
  }, [pathname]);

  return null;
}
