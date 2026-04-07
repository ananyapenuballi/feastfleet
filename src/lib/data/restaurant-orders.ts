import { OrderStatus, Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

const ACTIVE_STATUSES: OrderStatus[] = [
  OrderStatus.PENDING,
  OrderStatus.CONFIRMED,
  OrderStatus.PREPARING,
  OrderStatus.READY,
  OrderStatus.PICKED_UP,
  OrderStatus.OUT_FOR_DELIVERY,
];

const TERMINAL_STATUSES: OrderStatus[] = [OrderStatus.DELIVERED, OrderStatus.CANCELLED];

export type RestaurantOrderListFilter = "all" | "new" | "active" | "history";

const orderListSelect = {
  id: true,
  status: true,
  fulfillmentType: true,
  total: true,
  createdAt: true,
  statusNote: true,
  restaurant: { select: { id: true, name: true, slug: true } },
  user: { select: { id: true, name: true, email: true, phone: true } },
} as const;

export type RestaurantOrderListRow = Prisma.OrderGetPayload<{ select: typeof orderListSelect }>;

const orderDetailInclude = {
  restaurant: {
    select: {
      id: true,
      name: true,
      slug: true,
      addressText: true,
      city: true,
      latitude: true,
      longitude: true,
    },
  },
  address: true,
  user: { select: { id: true, name: true, email: true, phone: true } },
  driverAssignment: {
    select: {
      id: true,
      createdAt: true,
      driver: { select: { id: true, name: true, email: true, phone: true } },
    },
  },
  payment: {
    select: { method: true, status: true, amount: true },
  },
  items: {
    orderBy: { id: "asc" as const },
    include: {
      menuItem: { select: { id: true, slug: true } },
    },
  },
} as const;

export type RestaurantOrderDetail = Prisma.OrderGetPayload<{ include: typeof orderDetailInclude }>;

function startOfLocalToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function statusFilterWhere(
  filter: RestaurantOrderListFilter
): Prisma.OrderWhereInput | undefined {
  switch (filter) {
    case "new":
      return { status: OrderStatus.PENDING };
    case "active":
      return { status: { in: ACTIVE_STATUSES } };
    case "history":
      return { status: { in: TERMINAL_STATUSES } };
    default:
      return undefined;
  }
}

export async function listOrdersForRestaurantStaff(
  restaurantIds: string[],
  filter: RestaurantOrderListFilter,
  take = 100
): Promise<RestaurantOrderListRow[]> {
  if (!restaurantIds.length) return [];

  const extra = statusFilterWhere(filter);

  return prisma.order.findMany({
    where: {
      restaurantId: { in: restaurantIds },
      ...extra,
    },
    orderBy: { createdAt: "desc" },
    take,
    select: orderListSelect,
  });
}

export async function getOrderForRestaurantStaff(
  orderId: string,
  restaurantIds: string[]
): Promise<RestaurantOrderDetail | null> {
  if (!restaurantIds.length) return null;

  return prisma.order.findFirst({
    where: { id: orderId, restaurantId: { in: restaurantIds } },
    include: orderDetailInclude,
  });
}

export type RestaurantDashboardMetrics = {
  activeOrderCount: number;
  todayOrderCount: number;
  /** Sum of order totals placed today (excluding cancelled). */
  todayRevenue: number;
};

export async function getRestaurantDashboardMetrics(
  restaurantIds: string[]
): Promise<RestaurantDashboardMetrics> {
  if (!restaurantIds.length) {
    return {
      activeOrderCount: 0,
      todayOrderCount: 0,
      todayRevenue: 0,
    };
  }

  const start = startOfLocalToday();

  const [activeOrderCount, todayOrders] = await Promise.all([
    prisma.order.count({
      where: {
        restaurantId: { in: restaurantIds },
        status: { in: ACTIVE_STATUSES },
      },
    }),
    prisma.order.findMany({
      where: {
        restaurantId: { in: restaurantIds },
        createdAt: { gte: start },
        status: { not: OrderStatus.CANCELLED },
      },
      select: { total: true },
    }),
  ]);

  const todayRevenue = todayOrders.reduce((sum, o) => sum + Number(o.total), 0);

  return {
    activeOrderCount,
    todayOrderCount: todayOrders.length,
    todayRevenue,
  };
}

export { ACTIVE_STATUSES };
