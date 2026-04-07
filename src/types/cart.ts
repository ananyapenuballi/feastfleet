export type SelectedOptionSnapshot = {
  groupId: string;
  groupName: string;
  optionId: string;
  optionName: string;
  /** Decimal string for JSON + Prisma Json */
  priceModifier: string;
};

export type CartLineInput = {
  menuItemId: string;
  quantity: number;
  specialInstructions?: string | null;
  selectedOptions: SelectedOptionSnapshot[];
};

export type GuestCartLine = CartLineInput & {
  clientLineId: string;
  menuItemName: string;
  menuItemSlug: string;
  basePrice: string;
  imageUrl: string;
  imageFallbackUrl: string | null;
  isAvailable: boolean;
};

export type GuestCartMeta = {
  restaurantId: string;
  restaurantName: string;
  restaurantSlug: string;
};
