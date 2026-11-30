/**
 * US-02: where to send the user after logging in.
 * Only paths inside this site are allowed, so a link like
 * /login?next=https://evil.example can't send people to another site.
 */
export function safeRedirectPath(next: unknown, fallback = "/dashboard"): string {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
