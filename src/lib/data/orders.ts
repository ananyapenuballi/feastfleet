import { prisma } from "@/lib/prisma";

const orderDetailInclude = {
  restaurant: {
    select: {
      id: true,
      name: true,
      slug: true,
      addressText: true,
      city: true,
      state: true,
      latitude: true,
      longitude: true,
    },
  },
  address: true,
  driverAssignment: {
    select: {
      id: true,
      createdAt: true,
      driver: { select: { id: true, name: true, email: true, phone: true } },
    },
  },
  payment: {
    select: {
      method: true,
      status: true,
      amount: true,
      currency: true,
      providerRef: true,
    },
  },
  review: { select: { id: true } },
  items: {
    orderBy: { id: "asc" as const },
    include: {
      menuItem: { select: { id: true, slug: true } },
    },
  },
} as const;

export type OrderDetail = NonNullable<Awaited<ReturnType<typeof getOrderForUser>>>;

export async function getOrderForUser(orderId: string, userId: string) {
  return prisma.order.findFirst({
    where: { id: orderId, userId },
    include: orderDetailInclude,
  });
}

export async function listRecentOrdersForUser(userId: string, take = 30) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take,
    select: {
      id: true,
      status: true,
      total: true,
      fulfillmentType: true,
      createdAt: true,
      restaurant: { select: { name: true, slug: true } },
      payment: { select: { method: true, status: true } },
    },
  });
}
