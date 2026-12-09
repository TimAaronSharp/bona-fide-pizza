"use client";

import { useTransition } from "react";
import { deleteAddress } from "@/app/actions/address";

export function DeleteAddressButton({ addressId }: { addressId: string }) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      await deleteAddress(addressId);
    });
  }

  return (
    <button type="button" onClick={handleDelete} disabled={isPending}>
      {isPending ? "Deleting..." : "x"}
    </button>
  );
}