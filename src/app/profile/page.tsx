import type { Metadata } from "next";

import { requireAuth } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your profile and settings.",
};

export default async function ProfilePage() {
  const session = await requireAuth();
  const u = session.user;

  return (
    <div className="container max-w-screen-md py-12 md:py-16">
      <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
      <p className="mt-2 text-muted-foreground">Signed in as {u.email}</p>
      <dl className="mt-8 grid gap-4 rounded-xl border bg-card p-6 text-sm">
        <div>
          <dt className="font-medium text-muted-foreground">Name</dt>
          <dd className="mt-1">{u.name ?? "—"}</dd>
        </div>
        <div>
          <dt className="font-medium text-muted-foreground">Role</dt>
          <dd className="mt-1 font-mono text-xs">{u.role}</dd>
        </div>
      </dl>
    </div>
  );
}
