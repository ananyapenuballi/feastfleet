import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Get started",
  description: "Create a FeastFleet account.",
};

export default function SignupPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="New accounts are customers by default. Restaurant and driver access is assigned separately."
      footer={<p className="max-w-md mx-auto">Customer accounts only on this form. Other roles are assigned by administrators.</p>}
    >
      <SignupForm />
    </AuthShell>
  );
}
