"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import {
  AddressLabel,
  FulfillmentType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Prisma,
} from "@prisma/client";
import { z } from "zod";

import { getUserIdInAction } from "@/lib/auth/action-user";
import { sumOptionModifiers } from "@/lib/cart/pricing";
import { buildCheckoutTotals } from "@/lib/checkout/totals";
import { validateCartForOrder } from "@/lib/checkout/validate-cart-for-order";
import { getCartForUser } from "@/lib/data/cart";
import { getAddressForUser } from "@/lib/data/addresses";
import { processMockCardCapture } from "@/lib/payment/mock-card";
import { prisma } from "@/lib/prisma";
import type { SelectedOptionSnapshot } from "@/types/cart";

function revalidateAfterOrder() {
  revalidatePath("/cart");
  revalidatePath("/checkout");
  revalidatePath("/restaurants");
  revalidatePath("/orders");
  revalidatePath("/admin/orders");
  revalidatePath("/restaurant/orders");
}

const newAddressSchema = z.object({
  label: z.nativeEnum(AddressLabel),
  recipientName: z.string().max(120).optional().nullable(),
  addressLine1: z.string().min(1).max(200),
  addressLine2: z.string().max(200).optional().nullable(),
  city: z.string().min(1).max(120),
  state: z.string().max(64).optional().nullable(),
  postalCode: z.string().min(3).max(20),
  country: z.string().max(2).default("US"),
  instructions: z.string().max(500).optional().nullable(),
});

export async function createCheckoutAddressAction(
  input: unknown
): Promise<{ ok: true; addressId: string } | { ok: false; message: string }> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "You must be signed in." };

  const parsed = newAddressSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Please check your address fields." };

  const d = parsed.data;
  const row = await prisma.address.create({
    data: {
      userId,
      label: d.label,
      recipientName: d.recipientName?.trim() || null,
      addressLine1: d.addressLine1.trim(),
      addressLine2: d.addressLine2?.trim() || null,
      city: d.city.trim(),
      state: d.state?.trim() || null,
      postalCode: d.postalCode.trim(),
      country: d.country || "US",
      instructions: d.instructions?.trim() || null,
    },
  });

  revalidatePath("/checkout");
  revalidatePath("/addresses");
  return { ok: true, addressId: row.id };
}

const placeOrderSchema = z.object({
  addressId: z.string().cuid().nullish(),
  fulfillmentType: z.nativeEnum(FulfillmentType),
  paymentMethod: z.nativeEnum(PaymentMethod),
  idempotencyKey: z.string().min(8).max(120).optional(),
});

type CartNonNull = NonNullable<Awaited<ReturnType<typeof getCartForUser>>>;

async function createOrderItemsAndClearCart(tx: Prisma.TransactionClient, cart: CartNonNull, orderId: string) {

  for (const row of cart.items) {
    const options = (row.selectedOptions as SelectedOptionSnapshot[] | null) ?? [];
    const baseUnit = Number(row.menuItem.price);
    const optionsExtra = sumOptionModifiers(options);
    const unitTotal = baseUnit + optionsExtra;
    const lineTotal = unitTotal * row.quantity;

    await tx.orderItem.create({
      data: {
        orderId,
        menuItemId: row.menuItemId,
        quantity: row.quantity,
        nameSnapshot: row.menuItem.name,
        baseUnitPrice: new Prisma.Decimal(baseUnit.toFixed(2)),
        selectedOptions: options.length ? (options as unknown as Prisma.InputJsonValue) : undefined,
        optionsExtraPerUnit: new Prisma.Decimal(optionsExtra.toFixed(2)),
        unitTotalSnapshot: new Prisma.Decimal(unitTotal.toFixed(2)),
        lineTotal: new Prisma.Decimal(lineTotal.toFixed(2)),
        specialInstructions: row.specialInstructions?.trim() || null,
      },
    });
  }

  await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
  await tx.cart.update({
    where: { id: cart.id },
    data: { restaurantId: null },
  });
}

export async function placeOrderAction(
  input: unknown
): Promise<{ ok: true; orderId: string } | { ok: false; message: string }> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "You must be signed in to place an order." };

  const parsed = placeOrderSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid checkout data." };

  const { addressId, fulfillmentType, paymentMethod, idempotencyKey } = parsed.data;

  if (idempotencyKey) {
    const dup = await prisma.order.findUnique({
      where: { idempotencyKey },
      select: { id: true, userId: true },
    });
    if (dup) {
      if (dup.userId !== userId) return { ok: false, message: "Invalid request." };
      return { ok: true, orderId: dup.id };
    }
  }

  if (fulfillmentType === FulfillmentType.DELIVERY) {
    if (!addressId) return { ok: false, message: "Select a delivery address." };
    const addr = await getAddressForUser(userId, addressId);
    if (!addr) return { ok: false, message: "That address is not available." };
  }

  const cart = await getCartForUser(userId);
  const validation = validateCartForOrder(cart);
  if (!validation.ok) return { ok: false, message: validation.message };

  const lines = cart!.items.map((row) => ({
    quantity: row.quantity,
    basePrice: row.menuItem.price,
    selectedOptions: (row.selectedOptions as SelectedOptionSnapshot[] | null) ?? [],
  }));

  const totals = buildCheckoutTotals(lines, cart!.restaurant!, fulfillmentType);
  const totalDecimal = new Prisma.Decimal(totals.total.toFixed(2));

  if (paymentMethod === PaymentMethod.MOCK_CARD) {
    const capture = await processMockCardCapture({
      amount: totals.total,
      currency: "usd",
    });
    if (!capture.ok) {
      return { ok: false, message: capture.message };
    }

    const orderId = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          userId,
          restaurantId: cart!.restaurantId!,
          addressId: fulfillmentType === FulfillmentType.DELIVERY ? addressId ?? null : null,
          status: OrderStatus.PENDING,
          fulfillmentType,
          subtotal: new Prisma.Decimal(totals.subtotal.toFixed(2)),
          deliveryFee: new Prisma.Decimal(totals.deliveryFee.toFixed(2)),
          serviceFee: new Prisma.Decimal(totals.serviceFee.toFixed(2)),
          taxTotal: new Prisma.Decimal(totals.taxTotal.toFixed(2)),
          total: totalDecimal,
          idempotencyKey: idempotencyKey ?? null,
        },
      });

      await tx.payment.create({
        data: {
          userId,
          orderId: order.id,
          amount: totalDecimal,
          currency: "usd",
          method: PaymentMethod.MOCK_CARD,
          status: PaymentStatus.SUCCEEDED,
          providerRef: capture.providerRef,
          idempotencyKey: idempotencyKey ?? null,
        },
      });

      await createOrderItemsAndClearCart(tx, cart!, order.id);
      return order.id;
    });

    revalidateAfterOrder();
    revalidatePath(`/orders/${orderId}`);
    return { ok: true, orderId };
  }

  if (paymentMethod === PaymentMethod.CASH_ON_DELIVERY) {
    const orderId = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          userId,
          restaurantId: cart!.restaurantId!,
          addressId: fulfillmentType === FulfillmentType.DELIVERY ? addressId ?? null : null,
          status: OrderStatus.PENDING,
          fulfillmentType,
          subtotal: new Prisma.Decimal(totals.subtotal.toFixed(2)),
          deliveryFee: new Prisma.Decimal(totals.deliveryFee.toFixed(2)),
          serviceFee: new Prisma.Decimal(totals.serviceFee.toFixed(2)),
          taxTotal: new Prisma.Decimal(totals.taxTotal.toFixed(2)),
          total: totalDecimal,
          idempotencyKey: idempotencyKey ?? null,
        },
      });

      await tx.payment.create({
        data: {
          userId,
          orderId: order.id,
          amount: totalDecimal,
          currency: "usd",
          method: PaymentMethod.CASH_ON_DELIVERY,
          status: PaymentStatus.COD_PENDING,
          idempotencyKey: idempotencyKey ?? null,
        },
      });

      await createOrderItemsAndClearCart(tx, cart!, order.id);
      return order.id;
    });

    revalidateAfterOrder();
    revalidatePath(`/orders/${orderId}`);
    return { ok: true, orderId };
  }

  return { ok: false, message: "Unsupported payment method." };
}
