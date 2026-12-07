"use client";

import { useEffect } from "react";

// Pushes a dataLayer event when an element with data-track is clicked.
// Only after the visitor accepted analytics cookies, so nothing is queued before consent.
export default function ClickTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const el = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-track]");
      if (!el) return;
      if (window.localStorage.getItem("cookie-consent") !== "granted") return;

      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: "cta_click",
        cta_id: el.dataset.track,
      });
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
