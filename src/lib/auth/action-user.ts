import "server-only";

import { cookies, headers } from "next/headers";
import { getToken } from "next-auth/jwt";
import { getServerSession } from "next-auth";

import { authOptions } from "./options";

/**
 * Resolves the signed-in user id inside Server Actions.
 * Prefer getServerSession; fall back to decoding the JWT from cookies so cart
 * actions stay in sync with the browser session when session.user.id is missing.
 */
export async function getUserIdInAction(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  const fromSession = session?.user?.id;
  if (fromSession) return fromSession;

  const secret = authOptions.secret ?? process.env.NEXTAUTH_SECRET;
  if (!secret) return null;

  const cookieStore = cookies();
  const cookieRecord = Object.fromEntries(cookieStore.getAll().map((c) => [c.name, c.value]));

  try {
    const token = await getToken({
      req: {
        headers: headers(),
        cookies: cookieRecord,
      } as unknown as Parameters<typeof getToken>[0]["req"],
      secret,
    });
    if (!token) return null;
    const id =
      typeof token.sub === "string" && token.sub
        ? token.sub
        : typeof token.id === "string" && token.id
          ? token.id
          : null;
    return id;
  } catch {
    return null;
  }
}
