import type { Metadata } from "next";

import { ComingSoonPage } from "@/components/layout/coming-soon";

export const metadata: Metadata = {
  title: "Search",
  description: "Search restaurants and dishes.",
};

export default function SearchPage() {
  return (
    <ComingSoonPage
      title="Search"
      description="Full-text search across restaurants and menu items is planned for an upcoming release."
    />
  );
}
