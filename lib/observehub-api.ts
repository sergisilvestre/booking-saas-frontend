import { apiFetch } from "@/lib/api";

/** Adapter so the shared ObserveHubMonitoring component can call this app's API (apiFetch returns a Response). */
export async function api<T = unknown>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const response = await apiFetch(path.replace(/^\//, ""), {
    method: options.method ?? "GET",
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    showLoading: false,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error((data as { message?: string }).message ?? `Request failed (${response.status})`);
  return data as T;
}
