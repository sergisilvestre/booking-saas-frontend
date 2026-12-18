"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "";
const ENDPOINT = `${API.replace(/\/+$/, "").replace(/\/api$/, "")}/api/visits`;
// Where this app keeps its session: localStorage keys holding a bearer token and/or a session cookie.
// Only used so the API can tell logged-in users from guests; the token is never stored by the analytics.
const TOKEN_KEYS: string[] = ["token"];
const COOKIES = false;

function sessionToken(): string | null {
  try {
    for (const key of TOKEN_KEYS) {
      const value = localStorage.getItem(key);
      if (value) return value;
    }
  } catch {
    // Storage may be blocked.
  }
  return null;
}

/** Page-view beacon: sent when the browser is idle, never blocks rendering. No cookies or ids are created. */
export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !API || !pathname) return;
    if (navigator.doNotTrack === "1") return;

    const send = () => {
      try {
        const body = JSON.stringify({ path: pathname });
        const token = sessionToken();

        if (!token && !COOKIES) {
          if (!navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: "text/plain" }))) {
            void fetch(ENDPOINT, { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {});
          }
          return;
        }

        // Logged in: the API checks the session itself, so the "logged in" flag cannot be faked from the page.
        void fetch(ENDPOINT, {
          method: "POST",
          body,
          keepalive: true,
          credentials: COOKIES ? "include" : "omit",
          headers: { "Content-Type": "text/plain", Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        }).catch(() => {});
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
