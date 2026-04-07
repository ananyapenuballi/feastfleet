import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

type ComingSoonPageProps = {
  title: string;
  description?: string;
};

export function ComingSoonPage({ title, description }: ComingSoonPageProps) {
  return (
    <div className="container max-w-screen-md py-16 md:py-24 text-center">
      <p className="text-sm font-medium text-muted-foreground">FeastFleet</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
      <p className="mt-4 text-muted-foreground leading-relaxed">
        {description ??
          "This screen is not wired up in the current milestone. Use the link below to return home."}
      </p>
      <Button asChild className="mt-10">
        <Link href={ROUTES.home}>Back to home</Link>
      </Button>
    </div>
  );
}
