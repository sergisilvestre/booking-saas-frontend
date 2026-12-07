"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/observehub-api";

// Address of the settings API (install-backoffice.py <dir> <middleware> <prefix> mounts it at /<prefix>/observehub).
const BASE = "/admin/observehub";

// Self-contained (Tailwind only) so it can be dropped into any Next.js app that has `api(path, { method, body })`.
const btn = "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50";
const btnGhost = "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50";
const input = "w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-slate-500";
const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Error");

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-slate-600">{label}</span>
      {children}
    </label>
  );
}

function ErrorText({ error }: { error: string | null }) {
  return error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null;
}

/** Minimal loader: fetches once and exposes reload(). */
function useLoad<T>(fn: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    fn().then((d) => { setData(d); setError(null); }).catch((e) => setError(errMsg(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);
  return { data, error, reload: () => setTick((n) => n + 1) };
}

type Hub = { source: "env" | "database" | "none"; url: string | null; web_url: string | null; service: string | null; has_key: boolean; key_hint: string | null; organization: string | null; can_connect: boolean };

export function ObserveHubMonitoring() {
  const t = (text: string) => text;
  const hub = useLoad(() => api<Hub>(BASE));
  const [form, setForm] = useState<{ url?: string; web_url?: string; service?: string; key?: string }>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const handled = useRef(false);

  const run = async (fn: () => Promise<{ message?: string } | void>, ok?: string) => {
    setError(null); setMsg(null);
    try { const r = await fn(); setMsg((r && r.message) || ok || null); } catch (e) { setError(errMsg(e)); }
  };

  // Back from ObserveHub with ?code=...&state=...: swap the code for the key and clean the address bar.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const code = q.get("code"), state = q.get("state");
    if (!code || !state || handled.current) return;
    handled.current = true;
    window.history.replaceState(null, "", window.location.pathname);
    run(async () => { await api(BASE + "/callback", { method: "POST", body: { code, state } }); hub.reload(); }, t("Connected to ObserveHub."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!hub.data) return <ErrorText error={hub.error} />;
  const h = hub.data;
  const connected = h.source !== "none";
  const status = h.source === "env" ? t("Configured in the server environment.") : connected ? `${t("Connected to")} ${h.organization ?? "ObserveHub"}.` : t("Not connected.");

  const save = () => run(async () => { await api(BASE, { method: "PUT", body: form }); setForm({}); hub.reload(); }, t("Saved."));
  const connect = () => run(async () => {
    const r = await api<{ url: string }>(BASE + "/connect", { method: "POST", body: { return_url: window.location.origin + window.location.pathname } });
    window.location.assign(r.url);
  });

  return (
    <section className="max-w-2xl space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <h2 className="font-semibold text-gray-900">{t("Monitoring (ObserveHub)")}</h2>
        <span className={`size-2.5 rounded-full ${connected ? "bg-emerald-500" : "bg-gray-300"}`} />
      </div>
      <p className="text-sm text-slate-600">{status} {t("Errors from the API and the web app are sent to ObserveHub.")}</p>
      <ErrorText error={error} />
      {msg && <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">{msg}</p>}

      <dl className="grid grid-cols-[11rem_1fr] gap-y-2 gap-x-3 gap-y-1 rounded-xl bg-gray-50 px-4 py-3 text-sm">
        <dt className="text-slate-500">{t("ObserveHub API URL")}</dt><dd className="break-all">{h.url ?? "—"}</dd>
        <dt className="text-slate-500">{t("ObserveHub web address")}</dt><dd className="break-all">{h.web_url ?? "—"}</dd>
        <dt className="text-slate-500">{t("Service name")}</dt><dd>{h.service ?? "—"}</dd>
        <dt className="text-slate-500">{t("API key")}</dt><dd className="font-mono">{h.has_key ? h.key_hint : "—"}</dd>
        <dt className="text-slate-500">{t("Organization")}</dt><dd>{h.organization ?? "—"}</dd>
      </dl>

      {h.source === "env" ? (
        <p className="text-sm text-slate-500">{t("These values come from the server environment and cannot be edited here.")}</p>
      ) : (
        <details className="text-sm" open={!connected}>
          <summary className="cursor-pointer font-medium text-slate-700">{t("Edit configuration")}</summary>
          <div className="mt-3 space-y-3">
            <Field label="ObserveHub API URL"><input className={input} placeholder="https://" value={form.url ?? h.url ?? ""} onChange={(e) => setForm({ ...form, url: e.target.value })} /></Field>
            <Field label="ObserveHub web address"><input className={input} placeholder="https://" value={form.web_url ?? h.web_url ?? ""} onChange={(e) => setForm({ ...form, web_url: e.target.value })} /></Field>
            <Field label="Service name"><input className={input} value={form.service ?? h.service ?? ""} onChange={(e) => setForm({ ...form, service: e.target.value })} /></Field>
            <Field label="API key"><input className={input} type="password" autoComplete="off" placeholder={h.has_key ? t("Saved. Leave empty to keep it.") : "ohk_…"} value={form.key ?? ""} onChange={(e) => setForm({ ...form, key: e.target.value })} /></Field>
            <button className={btn} onClick={save}>{t("Save")}</button>
          </div>
        </details>
      )}

      <div className="flex flex-wrap gap-2">
        {!connected && <button className={btn} disabled={!h.can_connect} onClick={connect}>{t("Connect with ObserveHub")}</button>}
        {connected && <button className={btnGhost} onClick={() => run(() => api<{ message: string }>(BASE + "/test", { method: "POST" }))}>{t("Send test error")}</button>}
        {h.source === "database" && <button className={btnGhost} onClick={() => run(async () => { await api(BASE, { method: "DELETE" }); hub.reload(); }, t("Disconnected."))}>{t("Disconnect")}</button>}
      </div>
    </section>
  );
}
