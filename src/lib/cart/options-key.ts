import type { SelectedOptionSnapshot } from "@/types/cart";

/** Stable key for matching two cart lines (same item + same modifiers). */
export function optionsSignature(options: SelectedOptionSnapshot[]): string {
  if (!options.length) return "";
  const sorted = [...options].sort((a, b) => {
    const g = a.groupId.localeCompare(b.groupId);
    if (g !== 0) return g;
    return a.optionId.localeCompare(b.optionId);
  });
  return JSON.stringify(sorted);
}
