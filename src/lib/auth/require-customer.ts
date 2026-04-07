import "server-only";

import { UserRole } from "@prisma/client";

import { getUserIdInAction } from "@/lib/auth/action-user";
import { prisma } from "@/lib/prisma";

export async function requireCustomerInAction(): Promise<
  { ok: true; userId: string } | { ok: false; message: string }
> {
  const id = await getUserIdInAction();
  if (!id) return { ok: false, message: "Sign in to continue." };
  const user = await prisma.user.findUnique({
    where: { id },
    select: { role: true, isActive: true },
  });
  if (!user?.isActive) return { ok: false, message: "Account inactive." };
  if (user.role !== UserRole.CUSTOMER) return { ok: false, message: "Only customers can do that." };
  return { ok: true, userId: id };
}
