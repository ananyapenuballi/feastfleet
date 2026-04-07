import { FulfillmentType, OrderStatus, Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

import { getDriverProfile } from "@/lib/data/driver-profile";

const listCardSelect = {
  id: true,
  status: true,
  total: true,
  createdAt: true,
  updatedAt: true,
  restaurant: { select: { id: true, name: true, slug: true, addressText: true, city: true } },
  address: {
    select: {
      recipientName: true,
      addressLine1: true,
      addressLine2: true,
      city: true,
      state: true,
      postalCode: true,
    },
  },
  user: { select: { id: true, name: true, phone: true } },
} as const;

export type DriverDeliveryCard = Prisma.OrderGetPayload<{ select: typeof listCardSelect }>;

const detailInclude = {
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
  user: { select: { id: true, name: true, email: true, phone: true } },
  driverAssignment: {
    select: {
      id: true,
      driverId: true,
      createdAt: true,
    },
  },
  items: {
    orderBy: { id: "asc" as const },
    include: {
      menuItem: { select: { id: true, slug: true } },
    },
  },
  payment: { select: { method: true, status: true } },
} as const;

export type DriverDeliveryDetail = Prisma.OrderGetPayload<{ include: typeof detailInclude }>;

export type DriverDeliveryView = "pool" | "assigned";

function startOfLocalToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

const ACTIVE_DRIVER_STATUSES: OrderStatus[] = [
  OrderStatus.READY,
  OrderStatus.PICKED_UP,
  OrderStatus.OUT_FOR_DELIVERY,
];

/** Delivery orders waiting at the restaurant for a driver (unassigned). */
export async function listUnassignedPoolOrders(take = 50): Promise<DriverDeliveryCard[]> {
  return prisma.order.findMany({
    where: {
      fulfillmentType: FulfillmentType.DELIVERY,
      status: OrderStatus.READY,
      addressId: { not: null },
      driverAssignment: null,
      restaurant: { isActive: true },
    },
    orderBy: { createdAt: "asc" },
    take,
    select: listCardSelect,
  });
}

export async function listActiveAssignmentsForDriver(
  driverId: string
): Promise<DriverDeliveryCard[]> {
  const rows = await prisma.driverAssignment.findMany({
    where: {
      driverId,
      order: { status: { in: ACTIVE_DRIVER_STATUSES } },
    },
    select: { order: { select: listCardSelect } },
    orderBy: { createdAt: "asc" },
  });
  return rows.map((r) => r.order);
}

export async function listCompletedAssignmentsToday(driverId: string): Promise<DriverDeliveryCard[]> {
  const start = startOfLocalToday();
  const rows = await prisma.driverAssignment.findMany({
    where: {
      driverId,
      order: {
        status: OrderStatus.DELIVERED,
        updatedAt: { gte: start },
      },
    },
    select: { order: { select: listCardSelect } },
    orderBy: { order: { updatedAt: "desc" } },
  });
  return rows.map((r) => r.order);
}

export async function countActiveAssignmentsForDriver(driverId: string): Promise<number> {
  return prisma.driverAssignment.count({
    where: {
      driverId,
      order: { status: { in: ACTIVE_DRIVER_STATUSES } },
    },
  });
}

/**
 * Pool detail: driver must be online. Assigned detail: must be this driver.
 */
export async function getDriverDeliveryDetail(
  orderId: string,
  driverUserId: string
): Promise<{ view: DriverDeliveryView; order: DriverDeliveryDetail } | null> {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      fulfillmentType: FulfillmentType.DELIVERY,
      status: { not: OrderStatus.CANCELLED },
    },
    include: detailInclude,
  });

  if (!order) return null;

  const assignment = order.driverAssignment;
  if (assignment) {
    if (assignment.driverId !== driverUserId) return null;
    return { view: "assigned", order };
  }

  if (order.status !== OrderStatus.READY) return null;

  const profile = await prisma.driverProfile.findUnique({ where: { userId: driverUserId } });
  if (!profile?.isAvailable) return null;

  return { view: "pool", order };
}

export type DriverDashboardMetrics = {
  isAvailable: boolean;
  activeDeliveries: number;
  completedToday: number;
};

export async function getDriverDashboardMetrics(userId: string): Promise<DriverDashboardMetrics> {
  const profile = await getDriverProfile(userId);
  const [activeDeliveries, completedToday] = await Promise.all([
    countActiveAssignmentsForDriver(userId),
    prisma.driverAssignment.count({
      where: {
        driverId: userId,
        order: {
          status: OrderStatus.DELIVERED,
          updatedAt: { gte: startOfLocalToday() },
        },
      },
    }),
  ]);

  return {
    isAvailable: profile?.isAvailable ?? false,
    activeDeliveries,
    completedToday,
  };
}
