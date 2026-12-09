"use client";


import { useActionState } from "react";
import { AddressSelector } from "@/app/ui/components/address-selector";
import { AddressLocal, FormState } from "@/app/lib/definitions";
import { addToOrderAction } from "@/app/actions/order";
import { AddressForm } from "@/app/ui/components/addressForm";



export function CheckoutForm({ addresses }: { addresses: AddressLocal[] }) {
  const initialState: FormState = {
    error: null,
    success: false
  }

  const [state, formAction, isPending] = useActionState(addToOrderAction, initialState);

  return (
    <div>
      <form action={formAction}>
        <AddressSelector addresses={addresses} />
        {/*TODO PR1 Create/add credit card selector component. */}
        <button type="submit">Place Order</button>
      </form>
      <AddressForm />
    </div>
  )
}