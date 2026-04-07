import { prisma } from "@/lib/prisma";

export async function getDriverProfile(userId: string) {
  return prisma.driverProfile.findUnique({
    where: { userId },
  });
}

export async function ensureDriverProfile(userId: string) {
  return prisma.driverProfile.upsert({
    where: { userId },
    create: { userId, isAvailable: false },
    update: {},
  });
}

export async function setDriverAvailability(userId: string, isAvailable: boolean) {
  await ensureDriverProfile(userId);
  await prisma.driverProfile.update({
    where: { userId },
    data: { isAvailable },
  });
}
