"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { restaurantOrderAction } from "@/actions/restaurant-orders";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  markDeliveredLabel,
  readyActionLabel,
} from "@/lib/order/restaurant-order-labels";
import type { RestaurantOrderActionKind } from "@/lib/order/restaurant-transitions";
import { FulfillmentType } from "@prisma/client";

type Props = {
  orderId: string;
  fulfillmentType: FulfillmentType;
  allowedActions: RestaurantOrderActionKind[];
};

function actionButtonLabel(
  action: RestaurantOrderActionKind,
  fulfillment: FulfillmentType
): string {
  switch (action) {
    case "accept":
      return "Accept order";
    case "reject":
      return "Reject order";
    case "start_preparing":
      return "Mark preparing";
    case "mark_ready":
      return readyActionLabel(fulfillment);
    case "mark_delivered":
      return markDeliveredLabel(fulfillment);
  }
}

export function RestaurantOrderActions({ orderId, fulfillmentType, allowedActions }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectNote, setRejectNote] = useState("");

  function runAction(
    action: RestaurantOrderActionKind,
    opts?: { statusNote?: string | null; onSuccess?: () => void }
  ) {
    setError(null);
    startTransition(async () => {
      const res = await restaurantOrderAction({
        orderId,
        action,
        statusNote: opts?.statusNote ?? undefined,
      });
      if (!res.ok) {
        setError(res.message);
        return;
      }
      opts?.onSuccess?.();
      router.refresh();
    });
  }

  if (!allowedActions.length) {
    return (
      <p className="text-sm text-muted-foreground">
        No actions available for this status. Terminal orders cannot be changed here.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {allowedActions.map((action) => {
          if (action === "reject") {
            return (
              <Button
                key={action}
                type="button"
                variant="destructive"
                disabled={pending}
                onClick={() => setRejectOpen(true)}
              >
                {actionButtonLabel(action, fulfillmentType)}
              </Button>
            );
          }
          return (
            <Button
              key={action}
              type="button"
              variant={action === "accept" ? "default" : "secondary"}
              disabled={pending}
              onClick={() => runAction(action)}
            >
              {actionButtonLabel(action, fulfillmentType)}
            </Button>
          );
        })}
      </div>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject this order?</DialogTitle>
            <DialogDescription>
              The customer will see the order as cancelled. Optionally add a short note for your team or
              the customer.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reject-note">Reason (optional)</Label>
            <Textarea
              id="reject-note"
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="e.g. Out of stock on a key item"
              rows={3}
              maxLength={500}
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setRejectOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={pending}
              onClick={() =>
                runAction("reject", {
                  statusNote: rejectNote.trim() || null,
                  onSuccess: () => {
                    setRejectOpen(false);
                    setRejectNote("");
                  },
                })
              }
            >
              Reject order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
