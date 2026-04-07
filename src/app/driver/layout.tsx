import type { ReactNode } from "react";
import { UserRole } from "@prisma/client";

import { DriverShell } from "@/components/driver/driver-shell";
import { requireRole } from "@/lib/auth/session";

export default async function DriverSectionLayout({ children }: { children: ReactNode }) {
  await requireRole(UserRole.DRIVER);
  return <DriverShell>{children}</DriverShell>;
}
