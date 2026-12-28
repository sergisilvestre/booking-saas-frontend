import type { AdminApi, Requester, UserQuery } from "./types";

const qs = (q: Record<string, string | number | undefined>) =>
  new URLSearchParams(Object.entries(q).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)])).toString();

export function makeAdminApi({ request, download }: Requester): AdminApi {
  return {
    stats: () => request("/stats"),
    users: (q: UserQuery) => request(`/users?${qs(q)}`),
    suspend: (id) => request(`/users/${id}/suspend`, { method: "POST" }),
    unsuspend: (id) => request(`/users/${id}/unsuspend`, { method: "POST" }),
    revoke: (id) => request(`/users/${id}/revoke-sessions`, { method: "POST" }),
    remove: (id) => request(`/users/${id}`, { method: "DELETE" }),
    exportCsv: (q) => download(`/users/export?${qs(q)}`, "users.csv"),
  };
}
