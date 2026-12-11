/** Reports Next.js server-side errors (SSR, route handlers, server actions) to the app API, which forwards them to ObserveHub. */
export async function register() {}

export async function onRequestError(
  err: unknown,
  request: { path: string; method: string },
  context: { routerKind: string; routePath: string; routeType: string },
) {
  const api = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "").replace(/\/api$/, "");
  if (process.env.NODE_ENV !== "production" || !api) return;
  const e = err as { message?: string; stack?: string; digest?: string };
  try {
    await fetch(`${api}/api/client-errors`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        kind: "server",
        message: `[next-server] ${context.routeType} ${request.method} ${context.routePath}: ${e?.message ?? String(err)}`.slice(0, 1000),
        stack: e?.stack?.slice(0, 4000),
        page: request.path,
      }),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // Reporting must never break the app.
  }
}
