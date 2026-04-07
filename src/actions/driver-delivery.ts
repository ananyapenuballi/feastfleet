"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getUserIdInAction } from "@/lib/auth/action-user";
import { ensureDriverProfile, setDriverAvailability } from "@/lib/data/driver-profile";
import { prisma } from "@/lib/prisma";
import { FulfillmentType, OrderStatus, Prisma, UserRole } from "@prisma/client";

function revalidateDriverSurfaces(orderId: string) {
  revalidatePath("/driver/dashboard");
  revalidatePath("/driver/deliveries");
  revalidatePath(`/driver/deliveries/${orderId}`);
  revalidatePath("/restaurant/orders");
  revalidatePath(`/restaurant/orders/${orderId}`);
  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
}

async function requireDriverUserId(): Promise<string | null> {
  const userId = await getUserIdInAction();
  if (!userId) return null;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  if (user?.role !== UserRole.DRIVER) return null;
  return userId;
}

const orderIdSchema = z.object({
  orderId: z.string().cuid(),
});

export async function setDriverAvailabilityAction(
  input: unknown
): Promise<{ ok: true; isAvailable: boolean } | { ok: false; message: string }> {
  const parsed = z.object({ isAvailable: z.boolean() }).safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid request." };

  const userId = await requireDriverUserId();
  if (!userId) return { ok: false, message: "Not authorized." };

  await ensureDriverProfile(userId);
  await setDriverAvailability(userId, parsed.data.isAvailable);
  revalidatePath("/driver/dashboard");
  revalidatePath("/driver/deliveries");
  return { ok: true, isAvailable: parsed.data.isAvailable };
}

export async function claimDeliveryOrderAction(
  input: unknown
): Promise<{ ok: true } | { ok: false; message: string }> {
  const parsed = orderIdSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid order." };

  const userId = await requireDriverUserId();
  if (!userId) return { ok: false, message: "Not authorized." };

  const { orderId } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const profile = await tx.driverProfile.findUnique({ where: { userId } });
      if (!profile?.isAvailable) {
        throw new Error("GO_OFFLINE");
      }

      const activeCount = await tx.driverAssignment.count({
        where: {
          driverId: userId,
          order: {
            status: {
              in: [OrderStatus.READY, OrderStatus.PICKED_UP, OrderStatus.OUT_FOR_DELIVERY],
            },
          },
        },
      });
      if (activeCount > 0) {
        throw new Error("AT_LIMIT");
      }

      const order = await tx.order.findFirst({
        where: {
          id: orderId,
          fulfillmentType: FulfillmentType.DELIVERY,
          status: OrderStatus.READY,
          addressId: { not: null },
          driverAssignment: null,
        },
      });
      if (!order) {
        throw new Error("NOT_AVAILABLE");
      }

      await tx.driverAssignment.create({
        data: { orderId, driverId: userId },
      });
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { ok: false, message: "Another driver just claimed this order." };
    }
    const code = e instanceof Error ? e.message : "";
    if (code === "GO_OFFLINE") return { ok: false, message: "Go online to claim deliveries." };
    if (code === "AT_LIMIT")
      return { ok: false, message: "Finish your current delivery before claiming another." };
    if (code === "NOT_AVAILABLE")
      return { ok: false, message: "That delivery is no longer available." };
    throw e;
  }

  revalidateDriverSurfaces(orderId);
  return { ok: true };
}

export async function driverMarkPickedUpAction(
  input: unknown
): Promise<{ ok: true } | { ok: false; message: string }> {
  const parsed = orderIdSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid order." };

  const userId = await requireDriverUserId();
  if (!userId) return { ok: false, message: "Not authorized." };

  const { orderId } = parsed.data;

  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      fulfillmentType: FulfillmentType.DELIVERY,
      status: OrderStatus.READY,
      driverAssignment: { driverId: userId },
    },
  });
  if (!order) return { ok: false, message: "Order is not ready for pickup." };

  await prisma.order.update({
    where: { id: orderId },
    data: { status: OrderStatus.PICKED_UP },
  });

  revalidateDriverSurfaces(orderId);
  return { ok: true };
}

export async function driverMarkOutForDeliveryAction(
  input: unknown
): Promise<{ ok: true } | { ok: false; message: string }> {
  const parsed = orderIdSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid order." };

  const userId = await requireDriverUserId();
  if (!userId) return { ok: false, message: "Not authorized." };

  const { orderId } = parsed.data;

  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      fulfillmentType: FulfillmentType.DELIVERY,
      status: OrderStatus.PICKED_UP,
      driverAssignment: { driverId: userId },
    },
  });
  if (!order) return { ok: false, message: "Mark picked up before heading out." };

  await prisma.order.update({
    where: { id: orderId },
    data: { status: OrderStatus.OUT_FOR_DELIVERY },
  });

  revalidateDriverSurfaces(orderId);
  return { ok: true };
}

export async function driverMarkDeliveredAction(
  input: unknown
): Promise<{ ok: true } | { ok: false; message: string }> {
  const parsed = orderIdSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid order." };

  const userId = await requireDriverUserId();
  if (!userId) return { ok: false, message: "Not authorized." };

  const { orderId } = parsed.data;

  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      fulfillmentType: FulfillmentType.DELIVERY,
      status: OrderStatus.OUT_FOR_DELIVERY,
      driverAssignment: { driverId: userId },
    },
  });
  if (!order) return { ok: false, message: "Order is not out for delivery." };

  await prisma.order.update({
    where: { id: orderId },
    data: { status: OrderStatus.DELIVERED },
  });

  revalidateDriverSurfaces(orderId);
  return { ok: true };
}
