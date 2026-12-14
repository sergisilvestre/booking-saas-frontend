"use client";

import { useEffect } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "";
const ENDPOINT = `${API.replace(/\/+$/, "").replace(/\/api$/, "")}/api/client-errors`;
const IGNORED = [/ResizeObserver loop/i, /^Script error\.?$/i, /extension:\/\//i];
const MAX_PER_PAGE = 5;
const PLATFORM =
  typeof window !== "undefined" && (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()
    ? "android"
    : "web";

/** Reports uncaught browser errors to the app API (which forwards them to ObserveHub). */
export default function ErrorReporter() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !API) return;
    const seen = new Set<string>();

    const send = (kind: "error" | "unhandledrejection" | "network", message: string, stack?: string) => {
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
            platform: PLATFORM,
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

    // Failed API calls (network errors and 5xx) from the whole app, including the Android WebView.
    const origFetch = window.fetch;
    window.fetch = async (...args: Parameters<typeof fetch>) => {
      const url = String(args[0] instanceof Request ? args[0].url : args[0]);
      const own = url.startsWith(API) && !url.includes("/api/client-errors");
      try {
        const res = await origFetch(...args);
        if (own && res.status >= 500) send("network", `HTTP ${res.status} ${url.replace(API, "").split("?")[0]}`);
        return res;
      } catch (err) {
        if (own) send("network", `Network error ${url.replace(API, "").split("?")[0]}: ${err instanceof Error ? err.message : String(err)}`);
        throw err;
      }
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.fetch = origFetch;
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
