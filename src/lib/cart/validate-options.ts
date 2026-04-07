import type { SelectedOptionSnapshot } from "@/types/cart";

export type OptionGroupForValidation = {
  id: string;
  name: string;
  isRequired: boolean;
  minChoices: number;
  maxChoices: number;
  options: { id: string; name: string; priceModifier: unknown; isAvailable: boolean }[];
};

/**
 * Build snapshots from raw selection map groupId -> optionIds[] using loaded groups.
 */
export function buildSnapshotsFromSelection(
  groups: OptionGroupForValidation[],
  selection: Record<string, string[]>
): { ok: true; snapshots: SelectedOptionSnapshot[] } | { ok: false; message: string } {
  const snapshots: SelectedOptionSnapshot[] = [];

  for (const g of groups) {
    const picked = selection[g.id]?.filter(Boolean) ?? [];
    const availableIds = new Set(g.options.filter((o) => o.isAvailable).map((o) => o.id));

    const effectiveMin = g.isRequired ? Math.max(1, g.minChoices) : g.minChoices;

    if (picked.length < effectiveMin) {
      return {
        ok: false,
        message:
          effectiveMin <= 1 ?
            `Select an option for ${g.name}.`
          : `Choose at least ${effectiveMin} for ${g.name}.`,
      };
    }

    if (picked.length > g.maxChoices) {
      return { ok: false, message: `Too many choices for ${g.name} (max ${g.maxChoices}).` };
    }

    for (const optId of picked) {
      if (!availableIds.has(optId)) {
        return { ok: false, message: "One or more add-ons are no longer available." };
      }
      const opt = g.options.find((o) => o.id === optId)!;
      snapshots.push({
        groupId: g.id,
        groupName: g.name,
        optionId: opt.id,
        optionName: opt.name,
        priceModifier: String(opt.priceModifier ?? 0),
      });
    }
  }

  return { ok: true, snapshots };
}
