export type AdminUser = {
  id: number | string;
  name: string;
  email: string;
  usage_count: number | null;
  status: "active" | "suspended";
  is_superadmin: boolean;
  last_active_at: string | null;
  created_at: string;
};
export type AdminUsersPage = { data: AdminUser[]; last_page: number; total: number; from: number | null; to: number | null };
export type AdminStats = {
  users: number;
  new_7d: number;
  new_30d: number;
  active_7d: number;
  suspended: number;
  usage_total: number | null;
  usage_label: string;
  signups: { date: string; count: number }[];
  top_users: { id: number | string; name: string; email: string; usage_count: number | null }[];
};
export type UserQuery = { page: number; search: string; status: string; sort: string; dir: string };

export type AdminApi = {
  stats: () => Promise<AdminStats>;
  users: (q: UserQuery) => Promise<AdminUsersPage>;
  suspend: (id: AdminUser["id"]) => Promise<AdminUser>;
  unsuspend: (id: AdminUser["id"]) => Promise<AdminUser>;
  revoke: (id: AdminUser["id"]) => Promise<AdminUser>;
  remove: (id: AdminUser["id"]) => Promise<unknown>;
  exportCsv: (q: { search: string; status: string }) => Promise<void>;
};

export type Requester = {
  /** JSON request against the admin API root, e.g. request("/users?page=1"). */
  request: <T>(path: string, init?: { method?: string }) => Promise<T>;
  /** Download a CSV file from the admin API root. */
  download: (path: string, filename: string) => Promise<void>;
};
