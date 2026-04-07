import type { Metadata } from "next";
import { Suspense } from "react";

import { DemoAccountsHint } from "@/components/auth/demo-accounts-hint";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your FeastFleet account.",
};

export default function LoginPage() {
  return (
    <>
      <AuthShell
        title="Welcome back"
        subtitle="Sign in with your email and password. Wrong role? Sign out and try a different demo account."
        footer={
          <p>
            Checkout, orders, and partner tools require a matching account role.
          </p>
        }
      >
        <Suspense fallback={<div className="h-48 animate-pulse rounded-md bg-muted" aria-hidden />}>
          <LoginForm />
        </Suspense>
      </AuthShell>
      <div className="container max-w-lg px-4 pb-16 pt-2 md:px-6">
        <DemoAccountsHint />
      </div>
    </>
  );
}
