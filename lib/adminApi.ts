import { makeAdminApi } from "@/components/admin-kit/api";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/admin`;

async function call(path: string, init?: { method?: string }, accept = "application/json"): Promise<Response> {
  const res = await fetch(`${BASE}${path}`, {
    method: init?.method ?? "GET",
    headers: { Accept: accept, Authorization: `Bearer ${localStorage.getItem("token")}` },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message ?? "Request failed");
  }
  return res;
}

export const adminApi = makeAdminApi({
  request: async <T,>(path: string, init?: { method?: string }) => {
    const res = await call(path, init);
    return (res.status === 204 ? null : await res.json()) as T;
  },
  download: async (path, filename) => {
    const res = await call(path, undefined, "text/csv");
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },
});
