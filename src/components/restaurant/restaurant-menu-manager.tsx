"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { ChevronDown, ChevronUp, Pencil, Plus, Search } from "lucide-react";

import {
  createMenuCategoryAction,
  createMenuItemAction,
  moveMenuCategoryAction,
  moveMenuItemAction,
  toggleMenuItemFlagAction,
  updateMenuCategoryAction,
  updateMenuItemAction,
} from "@/actions/restaurant-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { StaffRestaurantOverview } from "@/lib/data/restaurant-staff";

export type StaffMenuItemRow = {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  price: string;
  imageUrl: string;
  imageFallbackUrl: string | null;
  isAvailable: boolean;
  isBestseller: boolean;
  isNew: boolean;
  isVegetarian: boolean;
  sortOrder: number;
};

export type StaffMenuCategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  menuItems: StaffMenuItemRow[];
};

type Props = {
  restaurants: StaffRestaurantOverview[];
  restaurantId: string;
  restaurantName: string;
  categories: StaffMenuCategoryRow[];
};

function Flash({ message, variant }: { message: string; variant: "ok" | "err" }) {
  return (
    <p
      className={cn(
        "rounded-md border px-3 py-2 text-sm",
        variant === "ok"
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100"
          : "border-destructive/30 bg-destructive/10 text-destructive"
      )}
      role="status"
    >
      {message}
    </p>
  );
}

export function RestaurantMenuManager({
  restaurants,
  restaurantId,
  restaurantName,
  categories: initialCategories,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [flash, setFlash] = useState<{ variant: "ok" | "err"; text: string } | null>(null);
  const [query, setQuery] = useState("");

  const [catDialog, setCatDialog] = useState<
    | { mode: "create" }
    | { mode: "edit"; category: StaffMenuCategoryRow }
    | null
  >(null);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catActive, setCatActive] = useState(true);

  const [itemDialog, setItemDialog] = useState<
    | { mode: "create"; categoryId: string }
    | { mode: "edit"; item: StaffMenuItemRow }
    | null
  >(null);
  const [itemCategoryId, setItemCategoryId] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemDesc, setItemDesc] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemImage, setItemImage] = useState("");
  const [itemImageFb, setItemImageFb] = useState("");
  const [itemVeg, setItemVeg] = useState(false);
  const [itemBest, setItemBest] = useState(false);
  const [itemNew, setItemNew] = useState(false);
  const [itemAvail, setItemAvail] = useState(true);

  const reorderLocked = query.trim().length > 0;

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return initialCategories;
    return initialCategories
      .map((c) => ({
        ...c,
        menuItems: c.menuItems.filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.description.toLowerCase().includes(q) ||
            c.name.toLowerCase().includes(q)
        ),
      }))
      .filter((c) => c.menuItems.length > 0 || c.name.toLowerCase().includes(q));
  }, [initialCategories, query]);

  function showFlash(variant: "ok" | "err", text: string) {
    setFlash({ variant, text });
    window.setTimeout(() => setFlash(null), 5000);
  }

  function openCreateCategory() {
    setCatName("");
    setCatDesc("");
    setCatActive(true);
    setCatDialog({ mode: "create" });
  }

  function openEditCategory(c: StaffMenuCategoryRow) {
    setCatName(c.name);
    setCatDesc(c.description ?? "");
    setCatActive(c.isActive);
    setCatDialog({ mode: "edit", category: c });
  }

  function openCreateItem(categoryId: string) {
    setItemCategoryId(categoryId);
    setItemName("");
    setItemDesc("");
    setItemPrice("");
    setItemImage("");
    setItemImageFb("");
    setItemVeg(false);
    setItemBest(false);
    setItemNew(false);
    setItemAvail(true);
    setItemDialog({ mode: "create", categoryId });
  }

  function openEditItem(item: StaffMenuItemRow) {
    setItemCategoryId(item.categoryId);
    setItemName(item.name);
    setItemDesc(item.description);
    setItemPrice(item.price);
    setItemImage(item.imageUrl);
    setItemImageFb(item.imageFallbackUrl ?? "");
    setItemVeg(item.isVegetarian);
    setItemBest(item.isBestseller);
    setItemNew(item.isNew);
    setItemAvail(item.isAvailable);
    setItemDialog({ mode: "edit", item });
  }

  function submitCategory() {
    if (!catDialog) return;
    startTransition(async () => {
      if (catDialog.mode === "create") {
        const res = await createMenuCategoryAction({
          restaurantId,
          name: catName,
          description: catDesc || null,
        });
        if (!res.ok) showFlash("err", res.message);
        else {
          showFlash("ok", "Section created.");
          setCatDialog(null);
          router.refresh();
        }
      } else {
        const deactivate = catDialog.category.isActive && !catActive;
        if (deactivate) {
          const ok = window.confirm(
            "Deactivate this menu section? Items stay saved but the section is hidden from guests until reactivated."
          );
          if (!ok) return;
        }
        const res = await updateMenuCategoryAction({
          restaurantId,
          categoryId: catDialog.category.id,
          name: catName,
          description: catDesc || null,
          isActive: catActive,
        });
        if (!res.ok) showFlash("err", res.message);
        else {
          showFlash("ok", "Section updated.");
          setCatDialog(null);
          router.refresh();
        }
      }
    });
  }

  function submitItem() {
    if (!itemDialog) return;
    startTransition(async () => {
      if (itemDialog.mode === "create") {
        const res = await createMenuItemAction({
          restaurantId,
          categoryId: itemCategoryId,
          name: itemName,
          description: itemDesc,
          price: itemPrice,
          imageUrl: itemImage,
          imageFallbackUrl: itemImageFb || null,
          isVegetarian: itemVeg,
          isBestseller: itemBest,
          isNew: itemNew,
          isAvailable: itemAvail,
        });
        if (!res.ok) showFlash("err", res.message);
        else {
          showFlash("ok", "Item added to menu.");
          setItemDialog(null);
          router.refresh();
        }
      } else {
        const res = await updateMenuItemAction({
          restaurantId,
          menuItemId: itemDialog.item.id,
          categoryId: itemCategoryId,
          name: itemName,
          description: itemDesc,
          price: itemPrice,
          imageUrl: itemImage,
          imageFallbackUrl: itemImageFb || null,
          isVegetarian: itemVeg,
          isBestseller: itemBest,
          isNew: itemNew,
          isAvailable: itemAvail,
        });
        if (!res.ok) showFlash("err", res.message);
        else {
          showFlash("ok", "Item saved.");
          setItemDialog(null);
          router.refresh();
        }
      }
    });
  }

  function onToggleItem(
    menuItemId: string,
    field: "isAvailable" | "isBestseller" | "isNew",
    value: boolean
  ) {
    startTransition(async () => {
      const res = await toggleMenuItemFlagAction({ restaurantId, menuItemId, field, value });
      if (!res.ok) showFlash("err", res.message);
      else router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Menu for {restaurantName}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Guests only see active sections and available items on your public page.
          </p>
        </div>
        {restaurants.length > 1 ? (
          <div className="flex flex-col gap-1 sm:items-end">
            <Label htmlFor="menu-restaurant" className="text-xs text-muted-foreground">
              Location
            </Label>
            <select
              id="menu-restaurant"
              className="h-10 rounded-md border border-input bg-background px-3 text-sm shadow-sm"
              value={restaurantId}
              onChange={(e) => {
                router.push(`/restaurant/menu?r=${encodeURIComponent(e.target.value)}`);
              }}
            >
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      {flash ? <Flash message={flash.text} variant={flash.variant} /> : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Filter by item or section name…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter menu"
          />
          {reorderLocked ? (
            <p className="mt-1 text-xs text-muted-foreground">Clear the filter to reorder sections and items.</p>
          ) : null}
        </div>
        <Button type="button" onClick={openCreateCategory} disabled={pending}>
          <Plus className="mr-2 h-4 w-4" />
          New section
        </Button>
      </div>

      {filteredCategories.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-muted/20 px-6 py-14 text-center">
          <p className="font-medium">No sections yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Create a section, then add dishes. Everything saves to your live menu.
          </p>
          <Button className="mt-6" type="button" onClick={openCreateCategory}>
            Create first section
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredCategories.map((cat, catIndex) => (
            <section
              key={cat.id}
              className={cn(
                "rounded-xl border bg-card shadow-sm",
                !cat.isActive && "border-dashed opacity-90"
              )}
            >
              <div className="flex flex-col gap-3 border-b bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{cat.name}</h3>
                  {cat.isActive ? (
                    <Badge variant="secondary" className="text-xs">
                      Live
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-xs text-muted-foreground">
                      Hidden
                    </Badge>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {cat.menuItems.length} item{cat.menuItems.length === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    disabled={pending || reorderLocked || catIndex === 0}
                    aria-label="Move section up"
                    onClick={() =>
                      startTransition(async () => {
                        const res = await moveMenuCategoryAction({
                          restaurantId,
                          categoryId: cat.id,
                          direction: "up",
                        });
                        if (!res.ok) showFlash("err", res.message);
                        else router.refresh();
                      })
                    }
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    disabled={pending || reorderLocked || catIndex === filteredCategories.length - 1}
                    aria-label="Move section down"
                    onClick={() =>
                      startTransition(async () => {
                        const res = await moveMenuCategoryAction({
                          restaurantId,
                          categoryId: cat.id,
                          direction: "down",
                        });
                        if (!res.ok) showFlash("err", res.message);
                        else router.refresh();
                      })
                    }
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEditCategory(cat)}
                    disabled={pending}
                  >
                    <Pencil className="mr-1 h-3.5 w-3.5" />
                    Edit section
                  </Button>
                  <Button type="button" size="sm" onClick={() => openCreateItem(cat.id)} disabled={pending}>
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    Add item
                  </Button>
                </div>
              </div>

              <ul className="divide-y">
                {cat.menuItems.length === 0 ? (
                  <li className="px-4 py-8 text-center text-sm text-muted-foreground">
                    No items in this section yet.
                  </li>
                ) : (
                  cat.menuItems.map((item, itemIndex) => (
                    <li key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium">{item.name}</p>
                          {!item.isAvailable ? (
                            <Badge variant="outline" className="text-xs">
                              Hidden from menu
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="text-xs">
                              Available
                            </Badge>
                          )}
                          {item.isBestseller ? (
                            <Badge className="text-xs">Bestseller</Badge>
                          ) : null}
                          {item.isNew ? (
                            <Badge variant="outline" className="text-xs">
                              New
                            </Badge>
                          ) : null}
                          {item.isVegetarian ? (
                            <Badge variant="outline" className="text-xs text-emerald-700 dark:text-emerald-300">
                              Vegetarian
                            </Badge>
                          ) : null}
                        </div>
                        <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
                        <p className="text-sm font-semibold tabular-nums">{formatUsd(item.price)}</p>
                      </div>
                      <div className="flex flex-col gap-2 sm:items-end">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            disabled={pending || reorderLocked || itemIndex === 0}
                            aria-label="Move item up"
                            onClick={() =>
                              startTransition(async () => {
                                const res = await moveMenuItemAction({
                                  restaurantId,
                                  menuItemId: item.id,
                                  direction: "up",
                                });
                                if (!res.ok) showFlash("err", res.message);
                                else router.refresh();
                              })
                            }
                          >
                            <ChevronUp className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            disabled={pending || reorderLocked || itemIndex === cat.menuItems.length - 1}
                            aria-label="Move item down"
                            onClick={() =>
                              startTransition(async () => {
                                const res = await moveMenuItemAction({
                                  restaurantId,
                                  menuItemId: item.id,
                                  direction: "down",
                                });
                                if (!res.ok) showFlash("err", res.message);
                                else router.refresh();
                              })
                            }
                          >
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openEditItem(item)}
                            disabled={pending}
                          >
                            Edit
                          </Button>
                        </div>
                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                          <input
                            type="checkbox"
                            className="rounded border-input"
                            checked={item.isAvailable}
                            disabled={pending}
                            onChange={(e) => onToggleItem(item.id, "isAvailable", e.target.checked)}
                          />
                          Available
                        </label>
                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                          <input
                            type="checkbox"
                            className="rounded border-input"
                            checked={item.isBestseller}
                            disabled={pending}
                            onChange={(e) => onToggleItem(item.id, "isBestseller", e.target.checked)}
                          />
                          Bestseller
                        </label>
                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                          <input
                            type="checkbox"
                            className="rounded border-input"
                            checked={item.isNew}
                            disabled={pending}
                            onChange={(e) => onToggleItem(item.id, "isNew", e.target.checked)}
                          />
                          New
                        </label>
                      </div>
                    </li>
                  ))
                )}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Dialog open={catDialog !== null} onOpenChange={(o) => !o && setCatDialog(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{catDialog?.mode === "create" ? "New section" : "Edit section"}</DialogTitle>
            <DialogDescription>
              Sections group your menu. Hidden sections do not appear to customers.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="cat-name">Name</Label>
              <Input
                id="cat-name"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g. Chef specials"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-desc">Description (optional)</Label>
              <Textarea
                id="cat-desc"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                rows={2}
              />
            </div>
            {catDialog?.mode === "edit" ? (
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="rounded border-input"
                  checked={catActive}
                  onChange={(e) => setCatActive(e.target.checked)}
                />
                Section visible on public menu
              </label>
            ) : null}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setCatDialog(null)}>
              Cancel
            </Button>
            <Button type="button" onClick={submitCategory} disabled={pending || !catName.trim()}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={itemDialog !== null} onOpenChange={(o) => !o && setItemDialog(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{itemDialog?.mode === "create" ? "New menu item" : "Edit menu item"}</DialogTitle>
            <DialogDescription>
              Use a full image URL (HTTPS). Toggle availability to hide without deleting.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="item-cat">Section</Label>
              <select
                id="item-cat"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={itemCategoryId}
                onChange={(e) => setItemCategoryId(e.target.value)}
              >
                {initialCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-name">Name</Label>
              <Input id="item-name" value={itemName} onChange={(e) => setItemName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-desc">Description</Label>
              <Textarea
                id="item-desc"
                value={itemDesc}
                onChange={(e) => setItemDesc(e.target.value)}
                rows={3}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="item-price">Price (USD)</Label>
                <Input
                  id="item-price"
                  inputMode="decimal"
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  placeholder="12.99"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="item-img">Image URL</Label>
                <Input
                  id="item-img"
                  type="url"
                  value={itemImage}
                  onChange={(e) => setItemImage(e.target.value)}
                  placeholder="https://…"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="item-img-fb">Fallback image URL (optional)</Label>
                <Input
                  id="item-img-fb"
                  type="url"
                  value={itemImageFb}
                  onChange={(e) => setItemImageFb(e.target.value)}
                  placeholder="https://…"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="rounded border-input"
                  checked={itemAvail}
                  onChange={(e) => setItemAvail(e.target.checked)}
                />
                Available
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="rounded border-input"
                  checked={itemBest}
                  onChange={(e) => setItemBest(e.target.checked)}
                />
                Bestseller
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="rounded border-input"
                  checked={itemNew}
                  onChange={(e) => setItemNew(e.target.checked)}
                />
                New
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="rounded border-input"
                  checked={itemVeg}
                  onChange={(e) => setItemVeg(e.target.checked)}
                />
                Vegetarian
              </label>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setItemDialog(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              onClick={submitItem}
              disabled={
                pending ||
                !itemName.trim() ||
                !itemDesc.trim() ||
                !itemPrice.trim() ||
                !itemImage.trim() ||
                !itemCategoryId
              }
            >
              Save item
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
