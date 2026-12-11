import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

/**
 * Checks `Authorization: Bearer <ADMIN_TOKEN>`.
 * Returns a 401/500 Response when the request is not allowed, or null when it is.
 */
export function requireAdmin(request: Request): Response | null {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) {
    return Response.json({ error: "ADMIN_TOKEN is not configured on the server" }, { status: 500 });
  }
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  // Compare fixed-length digests so the check takes the same time for any input.
  if (!token || !timingSafeEqual(digest(token), digest(expected))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
