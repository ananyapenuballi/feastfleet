import Link from "next/link";

import { APP_NAME, ROUTES } from "@/lib/constants";

type AuthShellProps = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="container flex min-h-[calc(100vh-8rem)] max-w-lg flex-col justify-center px-4 py-12 md:py-16">
      <div className="mb-8 text-center">
        <Link href={ROUTES.home} className="inline-flex items-center justify-center text-sm font-semibold text-primary">
          {APP_NAME}
        </Link>
        <h1 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
        {subtitle ? <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      <div className="rounded-xl border bg-card p-6 shadow-sm md:p-8">{children}</div>
      {footer ? <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div> : null}
    </div>
  );
}
