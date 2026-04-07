import { AdminNav } from "@/components/admin/admin-nav";

type Props = {
  children: React.ReactNode;
};

export function AdminShell({ children }: Props) {
  return (
    <div className="min-h-[calc(100vh-4rem)] border-t bg-muted/15">
      <div className="container flex max-w-screen-2xl flex-col gap-6 px-4 py-6 md:flex-row md:px-6 lg:gap-10">
        <aside className="shrink-0 md:sticky md:top-20 md:self-start md:w-52">
          <p className="mb-2 hidden text-xs font-semibold uppercase tracking-wide text-muted-foreground md:block">
            Platform
          </p>
          <AdminNav />
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
