"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { adminSetUserActiveAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserRole } from "@prisma/client";

type Props = {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  actorUserId: string;
  loneActiveAdminId: string | null;
};

export function AdminUserActions({
  userId,
  email,
  name,
  role,
  isActive,
  actorUserId,
  loneActiveAdminId,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [nextActive, setNextActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const isSelf = userId === actorUserId;
  const isLoneAdmin = role === UserRole.ADMIN && loneActiveAdminId === userId && isActive;
  const disableDeactivate =
    (!isActive ? false : isSelf) || (!isActive ? false : isLoneAdmin);

  function openChange(active: boolean) {
    setNextActive(active);
    setError(null);
    setOpen(true);
  }

  function confirm() {
    setError(null);
    startTransition(async () => {
      const res = await adminSetUserActiveAction({ userId, isActive: nextActive });
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {isActive ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disableDeactivate || pending}
          onClick={() => openChange(false)}
        >
          Deactivate
        </Button>
      ) : (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={pending}
          onClick={() => openChange(true)}
        >
          Activate
        </Button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{nextActive ? "Activate account?" : "Deactivate account?"}</DialogTitle>
            <DialogDescription>
              {name} ({email}) — role {role}.{" "}
              {nextActive
                ? "They will be able to sign in again."
                : "They will be blocked from signing in until reactivated."}
            </DialogDescription>
          </DialogHeader>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="button" variant={nextActive ? "default" : "destructive"} disabled={pending} onClick={confirm}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
