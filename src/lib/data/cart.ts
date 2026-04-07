import { prisma } from "@/lib/prisma";
import type { SelectedOptionSnapshot } from "@/types/cart";

const cartInclude = {
  restaurant: {
    select: {
      id: true,
      name: true,
      slug: true,
      deliveryFee: true,
      freeDelivery: true,
      minimumOrder: true,
      isActive: true,
      status: true,
    },
  },
  items: {
    orderBy: { createdAt: "asc" as const },
    include: {
      menuItem: {
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          imageUrl: true,
          imageFallbackUrl: true,
          isAvailable: true,
          restaurantId: true,
        },
      },
    },
  },
} as const;

export type CartWithItems = Exclude<Awaited<ReturnType<typeof getCartForUser>>, null>;

export async function getCartForUser(userId: string) {
  return prisma.cart.findUnique({
    where: { userId },
    include: cartInclude,
  });
}

export async function getCartItemCount(userId: string): Promise<number> {
  const agg = await prisma.cartItem.aggregate({
    where: { cart: { userId } },
    _sum: { quantity: true },
  });
  return agg._sum.quantity ?? 0;
}

export function serializeCartForClient(cart: CartWithItems) {
  return {
    id: cart.id,
    restaurantId: cart.restaurantId,
    restaurant: cart.restaurant
      ? {
          id: cart.restaurant.id,
          name: cart.restaurant.name,
          slug: cart.restaurant.slug,
          deliveryFee: String(cart.restaurant.deliveryFee),
          freeDelivery: cart.restaurant.freeDelivery,
          minimumOrder: cart.restaurant.minimumOrder != null ? String(cart.restaurant.minimumOrder) : null,
        }
      : null,
    items: cart.items.map((row) => ({
      id: row.id,
      menuItemId: row.menuItemId,
      quantity: row.quantity,
      specialInstructions: row.specialInstructions,
      selectedOptions: (row.selectedOptions as SelectedOptionSnapshot[] | null) ?? [],
      menuItem: {
        id: row.menuItem.id,
        name: row.menuItem.name,
        slug: row.menuItem.slug,
        price: String(row.menuItem.price),
        imageUrl: row.menuItem.imageUrl,
        imageFallbackUrl: row.menuItem.imageFallbackUrl,
        isAvailable: row.menuItem.isAvailable,
      },
    })),
  };
}

export type SerializedCart = ReturnType<typeof serializeCartForClient>;
