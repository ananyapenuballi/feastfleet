"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { adminUpdateRestaurantAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RestaurantStatus } from "@prisma/client";

type Preset = "activate" | "hide" | "suspend";

type Props = {
  restaurantId: string;
  name: string;
  currentStatus: RestaurantStatus;
  isActive: boolean;
};

export function AdminRestaurantActions({ restaurantId, name, currentStatus, isActive }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<Preset>("activate");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function openPreset(p: Preset) {
    setPreset(p);
    setError(null);
    setOpen(true);
  }

  function applyPreset(p: Preset): { status?: RestaurantStatus; isActive: boolean } {
    switch (p) {
      case "activate":
        return { status: RestaurantStatus.ACTIVE, isActive: true };
      case "hide":
        return { isActive: false };
      case "suspend":
        return { status: RestaurantStatus.SUSPENDED, isActive: false };
      default:
        return { isActive: true };
    }
  }

  function confirm() {
    const payload = applyPreset(preset);
    setError(null);
    startTransition(async () => {
      const res = await adminUpdateRestaurantAction({
        restaurantId,
        ...payload,
      });
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  const title =
    preset === "activate" ? "Activate restaurant?" : preset === "hide" ? "Hide listing?" : "Suspend restaurant?";

  const body =
    preset === "activate"
      ? "Sets status to Active and shows the restaurant on the marketplace (subject to other checks)."
      : preset === "hide"
        ? "Sets the listing inactive. Use when you want to temporarily remove it from discovery."
        : "Marks the restaurant suspended and hides it from the marketplace.";

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        size="sm"
        variant="secondary"
        disabled={pending || (currentStatus === RestaurantStatus.ACTIVE && isActive)}
        onClick={() => openPreset("activate")}
      >
        Activate
      </Button>
      <Button type="button" size="sm" variant="outline" disabled={pending || !isActive} onClick={() => openPreset("hide")}>
        Hide
      </Button>
      <Button
        type="button"
        size="sm"
        variant="destructive"
        disabled={pending || currentStatus === RestaurantStatus.SUSPENDED}
        onClick={() => openPreset("suspend")}
      >
        Suspend
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              {name}: {body}
            </DialogDescription>
          </DialogHeader>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="button" disabled={pending} onClick={confirm}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
