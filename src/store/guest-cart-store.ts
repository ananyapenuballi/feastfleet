import { create } from "zustand";
import { persist } from "zustand/middleware";

import { optionsSignature } from "@/lib/cart/options-key";
import { buildSnapshotsFromSelection, type OptionGroupForValidation } from "@/lib/cart/validate-options";
import type { GuestCartLine, SelectedOptionSnapshot } from "@/types/cart";

export type GuestExportPayload = {
  restaurantId: string;
  lines: Array<{
    menuItemId: string;
    quantity: number;
    specialInstructions?: string | null;
    selectedOptions: SelectedOptionSnapshot[];
  }>;
};

type State = {
  restaurantId: string | null;
  restaurantName: string;
  restaurantSlug: string;
  deliveryFee: string;
  freeDelivery: boolean;
  lines: GuestCartLine[];
};

type Actions = {
  clear: () => void;
  addLine: (input: {
    restaurantId: string;
    restaurantName: string;
    restaurantSlug: string;
    deliveryFee: string;
    freeDelivery: boolean;
    menuItemId: string;
    menuItemName: string;
    menuItemSlug: string;
    basePrice: string;
    imageUrl: string;
    imageFallbackUrl: string | null;
    isAvailable: boolean;
    quantity: number;
    specialInstructions?: string | null;
    optionGroups: OptionGroupForValidation[];
    selection: Record<string, string[]>;
    replaceExistingRestaurant?: boolean;
  }) =>
    | { ok: true }
    | { ok: false; code: "CROSS_RESTAURANT"; restaurantName: string }
    | { ok: false; message: string };
  updateQuantity: (clientLineId: string, quantity: number) => void;
  removeLine: (clientLineId: string) => void;
  getExportPayload: () => GuestExportPayload | null;
};

const emptyMeta = (): Pick<
  State,
  "restaurantId" | "restaurantName" | "restaurantSlug" | "deliveryFee" | "freeDelivery"
> => ({
  restaurantId: null,
  restaurantName: "",
  restaurantSlug: "",
  deliveryFee: "0",
  freeDelivery: false,
});

export const useGuestCartStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...emptyMeta(),
      lines: [],

      clear: () => set({ ...emptyMeta(), lines: [] }),

      addLine: (input) => {
        if (!input.isAvailable) {
          return { ok: false, message: "This item is not available." };
        }

        const built = buildSnapshotsFromSelection(input.optionGroups, input.selection);
        if (!built.ok) return { ok: false, message: built.message };

        const snapshots = built.snapshots;
        const sig = optionsSignature(snapshots);

        const { restaurantId, restaurantName } = get();
        let lines = get().lines;

        if (lines.length > 0 && restaurantId && restaurantId !== input.restaurantId) {
          if (!input.replaceExistingRestaurant) {
            return {
              ok: false,
              code: "CROSS_RESTAURANT",
              restaurantName,
            };
          }
          set({ lines: [], ...emptyMeta() });
          lines = [];
        }

        const qty = Math.min(99, Math.max(1, Math.floor(input.quantity)));
        const clientLineId =
          typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `g_${Date.now()}_${Math.random()}`;

        const newLine: GuestCartLine = {
          clientLineId,
          menuItemId: input.menuItemId,
          menuItemName: input.menuItemName,
          menuItemSlug: input.menuItemSlug,
          basePrice: input.basePrice,
          imageUrl: input.imageUrl,
          imageFallbackUrl: input.imageFallbackUrl,
          isAvailable: input.isAvailable,
          quantity: qty,
          specialInstructions: input.specialInstructions?.trim() || null,
          selectedOptions: snapshots,
        };

        set((s) => {
          const nextLines = [...s.lines];
          const idx = nextLines.findIndex(
            (l) => l.menuItemId === input.menuItemId && optionsSignature(l.selectedOptions) === sig
          );

          if (idx >= 0) {
            nextLines[idx] = {
              ...nextLines[idx],
              quantity: Math.min(99, nextLines[idx].quantity + qty),
            };
          } else {
            nextLines.push(newLine);
          }

          return {
            restaurantId: input.restaurantId,
            restaurantName: input.restaurantName,
            restaurantSlug: input.restaurantSlug,
            deliveryFee: input.deliveryFee,
            freeDelivery: input.freeDelivery,
            lines: nextLines,
          };
        });

        return { ok: true };
      },

      updateQuantity: (clientLineId, quantity) => {
        const q = Math.min(99, Math.max(1, Math.floor(quantity)));
        set((s) => ({
          lines: s.lines.map((l) => (l.clientLineId === clientLineId ? { ...l, quantity: q } : l)),
        }));
      },

      removeLine: (clientLineId) => {
        set((s) => {
          const lines = s.lines.filter((l) => l.clientLineId !== clientLineId);
          if (lines.length === 0) {
            return { ...s, lines, ...emptyMeta() };
          }
          return { ...s, lines };
        });
      },

      getExportPayload: () => {
        const { restaurantId, lines } = get();
        if (!restaurantId || lines.length === 0) return null;
        return {
          restaurantId,
          lines: lines.map((l) => ({
            menuItemId: l.menuItemId,
            quantity: l.quantity,
            specialInstructions: l.specialInstructions,
            selectedOptions: l.selectedOptions,
          })),
        };
      },
    }),
    { name: "feastfleet-guest-cart-v1" }
  )
);
