/**
 * User roles for RBAC — wire to auth/session in a later step.
 */
export type UserRole = "CUSTOMER" | "RESTAURANT_STAFF" | "DRIVER" | "ADMIN";

export type NavItem = {
  href: string;
  label: string;
  external?: boolean;
};
