"use client";

import { useState } from "react";

import { AddToCartDialog, type CartRestaurantContext } from "@/components/cart/add-to-cart-dialog";
import { MenuItemCard, type MenuItemCardData } from "@/components/restaurants/menu-item-card";
import { Button } from "@/components/ui/button";
import type { ClientOptionGroup } from "@/types/menu-cart";

export type MenuItemForRestaurantMenu = MenuItemCardData & {
  slug: string;
  isAvailable: boolean;
  optionGroups: ClientOptionGroup[];
};

type Props = {
  restaurant: CartRestaurantContext;
  item: MenuItemForRestaurantMenu;
};

export function MenuItemRow({ restaurant, item }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <AddToCartDialog open={open} onOpenChange={setOpen} restaurant={restaurant} item={item} />
      <MenuItemCard
        item={item}
        footer={
          <Button size="sm" type="button" disabled={!item.isAvailable} onClick={() => setOpen(true)}>
            {item.isAvailable ? "Add to cart" : "Unavailable"}
          </Button>
        }
      />
    </>
  );
}
