"use server";

import { Prisma, UserRole } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { registerSchema } from "@/validations/auth";

export type RegisterResult = {
  error?: string;
  success?: boolean;
};

export async function registerCustomer(_prev: RegisterResult, formData: FormData): Promise<RegisterResult> {
  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.flatten().fieldErrors;
    const msg =
      first.name?.[0] ?? first.email?.[0] ?? first.password?.[0] ?? "Invalid input.";
    return { error: msg };
  }

  const { name, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  try {
    const passwordHash = await hashPassword(password);
    await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        passwordHash,
        role: UserRole.CUSTOMER,
        customerProfile: { create: {} },
      },
    });
    return { success: true };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { error: "An account with this email already exists." };
    }
    throw e;
  }
}
