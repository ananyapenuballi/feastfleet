"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getUserIdInAction } from "@/lib/auth/action-user";
import { getOrderForRestaurantStaff } from "@/lib/data/restaurant-orders";
import { getStaffRestaurantIds } from "@/lib/data/restaurant-staff";
import {
  allowedRestaurantActions,
  canTransitionRestaurantOrder,
  targetStatusForAction,
  type RestaurantOrderActionKind,
} from "@/lib/order/restaurant-transitions";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";

function revalidateRestaurantOrderPaths(orderId: string) {
  revalidatePath("/restaurant/dashboard");
  revalidatePath("/restaurant/orders");
  revalidatePath(`/restaurant/orders/${orderId}`);
  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/driver/dashboard");
  revalidatePath("/driver/deliveries");
  revalidatePath(`/driver/deliveries/${orderId}`);
}

const actionSchema = z.object({
  orderId: z.string().cuid(),
  action: z.enum(["accept", "reject", "start_preparing", "mark_ready", "mark_delivered"]),
  statusNote: z.string().max(500).optional().nullable(),
});

export async function restaurantOrderAction(
  input: unknown
): Promise<{ ok: true } | { ok: false; message: string }> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "You must be signed in." };

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  if (user?.role !== UserRole.RESTAURANT_STAFF) {
    return { ok: false, message: "Not authorized." };
  }

  const parsed = actionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid request." };

  const { orderId, action, statusNote } = parsed.data;
  const restaurantIds = await getStaffRestaurantIds(userId);
  const order = await getOrderForRestaurantStaff(orderId, restaurantIds);
  if (!order) return { ok: false, message: "Order not found." };

  const allowed = allowedRestaurantActions(order.status, order.fulfillmentType);
  if (!allowed.includes(action as RestaurantOrderActionKind)) {
    return { ok: false, message: "This action is not available for the current order status." };
  }

  const nextStatus = targetStatusForAction(action as RestaurantOrderActionKind);
  if (!nextStatus) return { ok: false, message: "Invalid action." };

  if (!canTransitionRestaurantOrder(order.status, nextStatus, order.fulfillmentType)) {
    return { ok: false, message: "That status change is not allowed." };
  }

  const note =
    action === "reject" ? (statusNote?.trim() ? statusNote.trim() : null) : undefined;

  await prisma.order.update({
    where: { id: orderId },
    data: {
      status: nextStatus,
      ...(note !== undefined ? { statusNote: note } : {}),
    },
  });

  revalidateRestaurantOrderPaths(orderId);
  return { ok: true };
}
