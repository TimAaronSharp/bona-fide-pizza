"use client";

import { AddressLocal } from "@/app/lib/definitions";
import { DeleteAddressButton } from "@/app/ui/components/buttons/delete-address-button";

export function AddressSelector({ addresses }: { addresses: AddressLocal[] }) {

  return (
    <div>
      {addresses.map((address) => (
        <fieldset key={address.id} className="border">
          <input type="radio" id={`address-${address.id}-id`} name="address-selection-group" value={address.id}></input>
          <label htmlFor={`address-${address.id}-id`}>{address.line1} {address.city} {address.state} {address.zipCode}</label>
          <button type="button" className="mx-4">Edit</button>
          <DeleteAddressButton addressId={address.id} key={`${address.id}-delete`} />
        </fieldset>
      ))}
    </div>
  )
}