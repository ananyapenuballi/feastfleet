import { PaymentMethod, PaymentStatus } from "@prisma/client";

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH_ON_DELIVERY]: "Cash on delivery",
  [PaymentMethod.MOCK_CARD]: "Card (demo)",
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  [PaymentStatus.COD_PENDING]: "Cash on delivery — pay when you receive",
  [PaymentStatus.PROCESSING]: "Processing",
  [PaymentStatus.SUCCEEDED]: "Paid",
  [PaymentStatus.FAILED]: "Failed",
};

export function paymentStatusBadgeClass(status: PaymentStatus): string {
  switch (status) {
    case PaymentStatus.SUCCEEDED:
      return "border-emerald-600/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100";
    case PaymentStatus.COD_PENDING:
      return "border-amber-500/40 bg-amber-500/10 text-amber-950 dark:text-amber-100";
    case PaymentStatus.PROCESSING:
      return "border-sky-500/40 bg-sky-500/10 text-sky-950 dark:text-sky-100";
    case PaymentStatus.FAILED:
      return "border-destructive/40 bg-destructive/10 text-destructive";
    default:
      return "";
  }
}
