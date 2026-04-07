"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { OrderStatus } from "@prisma/client";
import { z } from "zod";

import { requireCustomerInAction } from "@/lib/auth/require-customer";
import { prisma } from "@/lib/prisma";
import { syncRestaurantRatingFromReviews } from "@/lib/reviews/sync-restaurant-rating";

const reviewSchema = z.object({
  orderId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(2000).optional().nullable(),
});

export type SubmitReviewResult = { ok: true } | { ok: false; message: string };

export async function submitOrderReviewAction(input: unknown): Promise<SubmitReviewResult> {
  const auth = await requireCustomerInAction();
  if (!auth.ok) return { ok: false, message: auth.message };

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid review." };

  const { orderId, rating, comment } = parsed.data;
  const trimmed = comment?.trim() || null;

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: auth.userId },
    select: {
      id: true,
      status: true,
      restaurantId: true,
      restaurant: { select: { slug: true } },
      review: { select: { id: true } },
    },
  });

  if (!order) return { ok: false, message: "Order not found." };
  if (order.status !== OrderStatus.DELIVERED) return { ok: false, message: "Reviews unlock after delivery." };
  if (order.review) return { ok: false, message: "You already reviewed this order." };

  try {
    await prisma.review.create({
      data: {
        userId: auth.userId,
        restaurantId: order.restaurantId,
        orderId: order.id,
        rating,
        comment: trimmed,
      },
    });
    await syncRestaurantRatingFromReviews(order.restaurantId);
  } catch {
    return { ok: false, message: "Could not save review." };
  }

  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath(`/restaurants/${order.restaurant.slug}`);
  revalidatePath("/restaurants");
  revalidatePath("/");
  revalidatePath("/offers");
  revalidatePath("/favorites");
  return { ok: true };
}
