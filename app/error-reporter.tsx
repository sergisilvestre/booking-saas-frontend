"use client";

import { useEffect } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "";
const ENDPOINT = `${API.replace(/\/+$/, "").replace(/\/api$/, "")}/api/client-errors`;
const IGNORED = [/ResizeObserver loop/i, /^Script error\.?$/i, /extension:\/\//i];
const MAX_PER_PAGE = 5;

/** Reports uncaught browser errors to the app API (which forwards them to ObserveHub). */
export default function ErrorReporter() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !API) return;
    const seen = new Set<string>();

    const send = (kind: "error" | "unhandledrejection", message: string, stack?: string) => {
      if (!message || IGNORED.some((r) => r.test(message)) || seen.has(message) || seen.size >= MAX_PER_PAGE) return;
      seen.add(message);
      try {
        void fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            kind,
            message: message.slice(0, 1000),
            stack: stack?.slice(0, 4000),
            page: window.location.pathname,
          }),
          keepalive: true,
        }).catch(() => {});
      } catch {
        // Reporting must never break the app.
      }
    };

    const onError = (e: ErrorEvent) => send("error", e.message, e.error?.stack);
    const onRejection = (e: PromiseRejectionEvent) => {
      const r = e.reason;
      send("unhandledrejection", r instanceof Error ? r.message : String(r), r instanceof Error ? r.stack : undefined);
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
