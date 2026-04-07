"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getUserIdInAction } from "@/lib/auth/action-user";
import { countActiveAdmins } from "@/lib/data/admin";
import { ensureDriverProfile } from "@/lib/data/driver-profile";
import { prisma } from "@/lib/prisma";
import { RestaurantStatus, UserRole } from "@prisma/client";

async function requireAdminActor(): Promise<{ ok: true; userId: string } | { ok: false; message: string }> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "Unauthorized." };

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, isActive: true },
  });
  if (!user?.isActive || user.role !== UserRole.ADMIN) {
    return { ok: false, message: "Forbidden." };
  }
  return { ok: true, userId };
}

function revalidateAdminAndPublic() {
  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath("/admin/restaurants");
  revalidatePath("/admin/drivers");
  revalidatePath("/admin/orders");
  revalidatePath("/restaurants");
}

const userActiveSchema = z.object({
  userId: z.string().cuid(),
  isActive: z.boolean(),
});

export async function adminSetUserActiveAction(
  input: unknown
): Promise<{ ok: true } | { ok: false; message: string }> {
  const actor = await requireAdminActor();
  if (!actor.ok) return actor;

  const parsed = userActiveSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid request." };

  const { userId, isActive } = parsed.data;

  if (userId === actor.userId && !isActive) {
    return { ok: false, message: "You cannot deactivate your own admin account." };
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, isActive: true },
  });
  if (!target) return { ok: false, message: "User not found." };

  if (target.role === UserRole.ADMIN && !isActive) {
    const activeAdmins = await countActiveAdmins();
    if (activeAdmins <= 1 && target.isActive) {
      return { ok: false, message: "Cannot deactivate the last active admin." };
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: { isActive },
    });
    if (target.role === UserRole.DRIVER && !isActive) {
      await tx.driverProfile.updateMany({
        where: { userId },
        data: { isAvailable: false },
      });
    }
  });

  revalidateAdminAndPublic();
  revalidatePath("/driver/dashboard");
  revalidatePath("/driver/deliveries");
  return { ok: true };
}

const restaurantUpdateSchema = z
  .object({
    restaurantId: z.string().cuid(),
    status: z.nativeEnum(RestaurantStatus).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((d) => d.status !== undefined || d.isActive !== undefined, {
    message: "Provide status and/or isActive.",
  });

export async function adminUpdateRestaurantAction(
  input: unknown
): Promise<{ ok: true } | { ok: false; message: string }> {
  const actor = await requireAdminActor();
  if (!actor.ok) return actor;

  const parsed = restaurantUpdateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid request." };

  const { restaurantId, status, isActive } = parsed.data;

  const exists = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { id: true },
  });
  if (!exists) return { ok: false, message: "Restaurant not found." };

  await prisma.restaurant.update({
    where: { id: restaurantId },
    data: {
      ...(status !== undefined ? { status } : {}),
      ...(isActive !== undefined ? { isActive } : {}),
    },
  });

  revalidateAdminAndPublic();
  revalidatePath(`/admin/restaurants/${restaurantId}`);
  revalidatePath(`/restaurants/${restaurantId}`);
  return { ok: true };
}

const driverAvailabilitySchema = z.object({
  driverUserId: z.string().cuid(),
  isAvailable: z.boolean(),
});

export async function adminSetDriverAvailabilityAction(
  input: unknown
): Promise<{ ok: true } | { ok: false; message: string }> {
  const actor = await requireAdminActor();
  if (!actor.ok) return actor;

  const parsed = driverAvailabilitySchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid request." };

  const { driverUserId, isAvailable } = parsed.data;

  const user = await prisma.user.findUnique({
    where: { id: driverUserId },
    select: { role: true, isActive: true },
  });
  if (!user || user.role !== UserRole.DRIVER) {
    return { ok: false, message: "Not a driver account." };
  }
  if (!user.isActive) {
    return { ok: false, message: "Re-enable the driver user account before changing availability." };
  }

  await ensureDriverProfile(driverUserId);
  await prisma.driverProfile.update({
    where: { userId: driverUserId },
    data: { isAvailable },
  });

  revalidateAdminAndPublic();
  revalidatePath("/driver/dashboard");
  revalidatePath("/driver/deliveries");
  return { ok: true };
}
