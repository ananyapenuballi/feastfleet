import { UserRole } from "@prisma/client";

import { requireRole } from "./session";

/** Server Components under `/admin` — middleware also enforces ADMIN. */
export async function requireAdminSession() {
  return requireRole(UserRole.ADMIN);
}
