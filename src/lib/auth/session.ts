import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import type { UserRole } from "@prisma/client";

import { authOptions } from "./options";

export async function getCurrentSession() {
  return getServerSession(authOptions);
}

export async function getCurrentUser() {
  const session = await getCurrentSession();
  return session?.user ?? null;
}

/**
 * Use in Server Components / server actions when the route should require any logged-in user.
 * For pages also covered by middleware, this is a second line of defense.
 */
export async function requireAuth() {
  const session = await getCurrentSession();
  if (!session?.user) {
    redirect("/login");
  }
  return session;
}

/**
 * Use in Server Components when a specific role (or set of roles) is required.
 */
export async function requireRole(allowed: UserRole | UserRole[]) {
  const session = await requireAuth();
  const roles = Array.isArray(allowed) ? allowed : [allowed];
  if (!roles.includes(session.user.role)) {
    redirect("/");
  }
  return session;
}

export function hasRole(
  user: { role: UserRole } | null | undefined,
  allowed: UserRole | UserRole[]
): boolean {
  if (!user) return false;
  const roles = Array.isArray(allowed) ? allowed : [allowed];
  return roles.includes(user.role);
}
