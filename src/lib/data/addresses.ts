import { prisma } from "@/lib/prisma";

export async function listAddressesForUser(userId: string) {
  return prisma.address.findMany({
    where: { userId, isActive: true },
    orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
  });
}

export async function getAddressForUser(userId: string, addressId: string) {
  return prisma.address.findFirst({
    where: { id: addressId, userId, isActive: true },
  });
}
