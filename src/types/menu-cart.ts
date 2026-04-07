/** Serializable menu option groups for client customize + add-to-cart flows. */
export type ClientMenuOption = {
  id: string;
  name: string;
  priceModifier: string;
  isAvailable: boolean;
  isDefault: boolean;
};

export type ClientOptionGroup = {
  id: string;
  name: string;
  isRequired: boolean;
  minChoices: number;
  maxChoices: number;
  options: ClientMenuOption[];
};
