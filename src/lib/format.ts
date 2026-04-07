export function formatUsd(amount: unknown): string {
  const n = Number(amount);
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number.isFinite(n) ? n : 0);
}

export function formatRating(rating: unknown): string {
  const n = Number(rating);
  return (Number.isFinite(n) ? n : 0).toFixed(1);
}

export function formatDeliveryWindow(min: number, max: number): string {
  return `${min}–${max} min`;
}
