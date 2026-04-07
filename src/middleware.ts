import { withAuth } from "next-auth/middleware";

import type { UserRole } from "@prisma/client";

export default withAuth({
  callbacks: {
    authorized({ req, token }) {
      const { pathname } = req.nextUrl;
      if (!token) return false;

      const role = token.role as UserRole;

      if (pathname.startsWith("/admin")) {
        return role === "ADMIN";
      }
      if (pathname.startsWith("/restaurant")) {
        return role === "RESTAURANT_STAFF";
      }
      if (pathname.startsWith("/driver")) {
        return role === "DRIVER";
      }

      return true;
    },
  },
});

export const config = {
  matcher: [
    "/profile",
    "/profile/:path*",
    "/orders",
    "/orders/:path*",
    "/checkout",
    "/checkout/:path*",
    "/favorites",
    "/addresses",
    "/admin",
    "/admin/:path*",
    "/restaurant",
    "/restaurant/:path*",
    "/driver",
    "/driver/:path*",
  ],
};
