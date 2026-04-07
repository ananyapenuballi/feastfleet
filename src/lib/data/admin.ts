import {
  FulfillmentType,
  OrderStatus,
  Prisma,
  RestaurantStatus,
  UserRole,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";

const ACTIVE_DELIVERY_STATUSES: OrderStatus[] = [
  OrderStatus.READY,
  OrderStatus.PICKED_UP,
  OrderStatus.OUT_FOR_DELIVERY,
];

export type AdminOverviewMetrics = {
  totalUsers: number;
  totalRestaurants: number;
  totalDrivers: number;
  totalOrders: number;
  activeDeliveryOrders: number;
};

export async function getAdminOverviewMetrics(): Promise<AdminOverviewMetrics> {
  const [
    totalUsers,
    totalRestaurants,
    totalDrivers,
    totalOrders,
    activeDeliveryOrders,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.restaurant.count(),
    prisma.user.count({ where: { role: UserRole.DRIVER } }),
    prisma.order.count(),
    prisma.order.count({
      where: {
        fulfillmentType: FulfillmentType.DELIVERY,
        status: { in: ACTIVE_DELIVERY_STATUSES },
      },
    }),
  ]);

  return {
    totalUsers,
    totalRestaurants,
    totalDrivers,
    totalOrders,
    activeDeliveryOrders,
  };
}

export async function listAdminUsers(params: {
  role?: UserRole;
  q?: string;
  take?: number;
}) {
  const take = Math.min(params.take ?? 80, 200);
  const q = params.q?.trim();

  return prisma.user.findMany({
    where: {
      ...(params.role ? { role: params.role } : {}),
      ...(q
        ? {
            OR: [
              { email: { contains: q, mode: "insensitive" } },
              { name: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      phone: true,
      createdAt: true,
    },
  });
}

export async function countActiveAdmins(): Promise<number> {
  return prisma.user.count({
    where: { role: UserRole.ADMIN, isActive: true },
  });
}

/** When only one active admin exists, their account must stay active. */
export async function getLoneActiveAdminId(): Promise<string | null> {
  const rows = await prisma.user.findMany({
    where: { role: UserRole.ADMIN, isActive: true },
    select: { id: true },
    take: 2,
  });
  return rows.length === 1 ? rows[0].id : null;
}

export async function listAdminRestaurants(params: {
  status?: RestaurantStatus;
  q?: string;
  take?: number;
}) {
  const take = Math.min(params.take ?? 80, 200);
  const q = params.q?.trim();

  return prisma.restaurant.findMany({
    where: {
      ...(params.status ? { status: params.status } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { slug: { contains: q, mode: "insensitive" } },
              { city: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { name: "asc" },
    take,
    select: {
      id: true,
      name: true,
      slug: true,
      city: true,
      cuisine: true,
      status: true,
      isActive: true,
      featured: true,
      createdAt: true,
    },
  });
}

export async function getAdminRestaurant(restaurantId: string) {
  return prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      cuisine: true,
      city: true,
      state: true,
      addressText: true,
      status: true,
      isActive: true,
      featured: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { orders: true, staff: true } },
    },
  });
}

export type DriverOnlineFilter = "all" | "online" | "offline";
export type UserActiveFilter = "all" | "active" | "inactive";

export async function listAdminDrivers(params: {
  q?: string;
  online?: DriverOnlineFilter;
  userActive?: UserActiveFilter;
  take?: number;
}) {
  const take = Math.min(params.take ?? 80, 200);
  const q = params.q?.trim();

  const online = params.online ?? "all";
  const userActive = params.userActive ?? "all";

  const where: Prisma.UserWhereInput = {
    role: UserRole.DRIVER,
    ...(q
      ? {
          OR: [
            { email: { contains: q, mode: "insensitive" } },
            { name: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(userActive === "active"
      ? { isActive: true }
      : userActive === "inactive"
        ? { isActive: false }
        : {}),
    ...(online === "online"
      ? { driverProfile: { is: { isAvailable: true } } }
      : online === "offline"
        ? {
            OR: [
              { driverProfile: null },
              { driverProfile: { is: { isAvailable: false } } },
            ],
          }
        : {}),
  };

  return prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take,
    select: {
      id: true,
      email: true,
      name: true,
      isActive: true,
      phone: true,
      createdAt: true,
      driverProfile: { select: { id: true, isAvailable: true } },
      _count: { select: { driverAssignments: true } },
    },
  });
}

const adminOrderListSelect = {
  id: true,
  status: true,
  fulfillmentType: true,
  total: true,
  createdAt: true,
  user: { select: { id: true, name: true, email: true } },
  restaurant: { select: { id: true, name: true, slug: true } },
} as const;

export type AdminOrderListRow = Prisma.OrderGetPayload<{ select: typeof adminOrderListSelect }>;

export async function listAdminOrders(params: {
  status?: OrderStatus;
  fulfillment?: FulfillmentType;
  restaurantId?: string;
  from?: Date;
  to?: Date;
  take?: number;
}): Promise<AdminOrderListRow[]> {
  const take = Math.min(params.take ?? 100, 300);

  return prisma.order.findMany({
    where: {
      ...(params.status ? { status: params.status } : {}),
      ...(params.fulfillment ? { fulfillmentType: params.fulfillment } : {}),
      ...(params.restaurantId ? { restaurantId: params.restaurantId } : {}),
      ...(params.from || params.to
        ? {
            createdAt: {
              ...(params.from ? { gte: params.from } : {}),
              ...(params.to ? { lte: params.to } : {}),
            },
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take,
    select: adminOrderListSelect,
  });
}

const adminOrderDetailInclude = {
  user: { select: { id: true, name: true, email: true, phone: true } },
  restaurant: {
    select: {
      id: true,
      name: true,
      slug: true,
      city: true,
      addressText: true,
      latitude: true,
      longitude: true,
    },
  },
  address: true,
  driverAssignment: {
    select: {
      id: true,
      createdAt: true,
      driver: { select: { id: true, name: true, email: true } },
    },
  },
  payment: {
    select: {
      id: true,
      method: true,
      status: true,
      amount: true,
      currency: true,
      providerRef: true,
      failureReason: true,
      createdAt: true,
    },
  },
  items: {
    orderBy: { id: "asc" as const },
    include: {
      menuItem: { select: { id: true, slug: true } },
    },
  },
} as const;

export type AdminOrderDetail = Prisma.OrderGetPayload<{ include: typeof adminOrderDetailInclude }>;

export async function getAdminOrder(orderId: string): Promise<AdminOrderDetail | null> {
  return prisma.order.findUnique({
    where: { id: orderId },
    include: adminOrderDetailInclude,
  });
}

export async function listRestaurantsForAdminFilter() {
  return prisma.restaurant.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
    take: 200,
  });
}
