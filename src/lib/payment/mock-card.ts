import "server-only";

/**
 * Simulates card authorization + capture. Replace with Stripe PaymentIntent
 * confirmation when keys are configured — keep the same return shape.
 */
export async function processMockCardCapture(input: {
  amount: number;
  currency: string;
}): Promise<
  | { ok: true; providerRef: string }
  | { ok: false; message: string; declineCode?: string }
> {
  await new Promise((r) => setTimeout(r, 450));

  if (process.env.MOCK_CARD_FORCE_FAIL === "1") {
    return {
      ok: false,
      message: "Your card was declined (demo). Try cash on delivery or another card.",
      declineCode: "mock_declined",
    };
  }

  const suffix =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : `${Date.now()}`;

  return {
    ok: true,
    providerRef: `mock_pi_${input.currency}_${input.amount.toFixed(2)}_${suffix}`,
  };
}
