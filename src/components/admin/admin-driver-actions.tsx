"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { adminSetDriverAvailabilityAction, adminSetUserActiveAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Props = {
  driverUserId: string;
  name: string;
  email: string;
  userIsActive: boolean;
  isAvailable: boolean;
  hasProfile: boolean;
};

export function AdminDriverActions({
  driverUserId,
  name,
  email,
  userIsActive,
  isAvailable,
  hasProfile,
}: Props) {
  const router = useRouter();
  const [openAvail, setOpenAvail] = useState(false);
  const [nextAvail, setNextAvail] = useState(true);
  const [openUser, setOpenUser] = useState(false);
  const [nextUserActive, setNextUserActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function confirmAvailability() {
    setError(null);
    startTransition(async () => {
      const res = await adminSetDriverAvailabilityAction({
        driverUserId,
        isAvailable: nextAvail,
      });
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setOpenAvail(false);
      router.refresh();
    });
  }

  function confirmUser() {
    setError(null);
    startTransition(async () => {
      const res = await adminSetUserActiveAction({
        userId: driverUserId,
        isActive: nextUserActive,
      });
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setOpenUser(false);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {userIsActive && hasProfile ? (
        isAvailable ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => {
              setNextAvail(false);
              setError(null);
              setOpenAvail(true);
            }}
          >
            Force offline
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={pending}
            onClick={() => {
              setNextAvail(true);
              setError(null);
              setOpenAvail(true);
            }}
          >
            Allow online
          </Button>
        )
      ) : null}

      {userIsActive ? (
        <Button
          type="button"
          size="sm"
          variant="destructive"
          disabled={pending}
          onClick={() => {
            setNextUserActive(false);
            setError(null);
            setOpenUser(true);
          }}
        >
          Deactivate account
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={pending}
          onClick={() => {
            setNextUserActive(true);
            setError(null);
            setOpenUser(true);
          }}
        >
          Activate account
        </Button>
      )}

      <Dialog open={openAvail} onOpenChange={setOpenAvail}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{nextAvail ? "Allow driver online?" : "Force driver offline?"}</DialogTitle>
            <DialogDescription>
              {name} ({email}) — updates pool visibility only. Account stays {userIsActive ? "active" : "inactive"}.
            </DialogDescription>
          </DialogHeader>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setOpenAvail(false)}>
              Cancel
            </Button>
            <Button type="button" disabled={pending} onClick={confirmAvailability}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openUser} onOpenChange={setOpenUser}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{nextUserActive ? "Activate driver account?" : "Deactivate driver account?"}</DialogTitle>
            <DialogDescription>
              {name} ({email}). Deactivating also forces them offline in the pool.
            </DialogDescription>
          </DialogHeader>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setOpenUser(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant={nextUserActive ? "default" : "destructive"}
              disabled={pending}
              onClick={confirmUser}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
