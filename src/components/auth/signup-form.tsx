"use client";

import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { registerCustomer, type RegisterResult } from "@/actions/register";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/lib/constants";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "Creating account…" : "Create account"}
    </Button>
  );
}

const initialState: RegisterResult = {};

export function SignupForm() {
  const [state, formAction] = useFormState(registerCustomer, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction} className="space-y-5">
      {state.error ? (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-foreground">
          Account created. You can{" "}
          <Link href={ROUTES.login} className="font-medium text-primary hover:underline">
            sign in
          </Link>
          .
        </p>
      ) : null}
      <div className="space-y-2">
        <label htmlFor="signup-name" className="text-sm font-medium">
          Name
        </label>
        <Input id="signup-name" name="name" type="text" autoComplete="name" required maxLength={120} />
      </div>
      <div className="space-y-2">
        <label htmlFor="signup-email" className="text-sm font-medium">
          Email
        </label>
        <Input id="signup-email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="space-y-2">
        <label htmlFor="signup-password" className="text-sm font-medium">
          Password
        </label>
        <Input id="signup-password" name="password" type="password" autoComplete="new-password" required />
        <p className="text-xs text-muted-foreground">At least 8 characters, with one letter and one number.</p>
      </div>
      <SubmitButton />
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href={ROUTES.login} className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
