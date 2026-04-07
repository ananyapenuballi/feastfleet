import type { Metadata } from "next";

import { ComingSoonPage } from "@/components/layout/coming-soon";

export const metadata: Metadata = {
  title: "Addresses",
  description: "Saved delivery addresses.",
};

export default function AddressesPage() {
  return (
    <ComingSoonPage
      title="Addresses"
      description="Manage home, work, and custom delivery spots after the customer account area is connected."
    />
  );
}
