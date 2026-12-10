"use client";

import { AddressLocal } from "@/app/lib/definitions";
import { DeleteAddressButton } from "@/app/ui/components/buttons/delete-address-button";

export function AddressSelector({ addresses, editingAddress, onEdit, onCancel }: { addresses: AddressLocal[], editingAddress?: AddressLocal, onEdit: (address: AddressLocal) => void, onCancel: () => void }) {

  return (
    <div>
      {addresses.map((address) => (
        <fieldset key={address.id} className="border">
          <input type="radio" id={`address-${address.id}-id`} name="address-selection-group" value={address.id}></input>
          <label htmlFor={`address-${address.id}-id`}>{address.line1} {address.city} {address.state} {address.zipCode}</label>
          <button type="button" onClick={() => onEdit(address)} className="mx-4">Edit</button>
          {editingAddress?.id === address.id && (
            <button type="button" onClick={onCancel} className="mx-4">Cancel</button>
          )}
          <DeleteAddressButton addressId={address.id} key={`${address.id}-delete`} />
        </fieldset>
      ))}
      <fieldset>
        <input type="radio" id="carryout-id" name="address-selection-group" value={""} />
        <label htmlFor="carryout-id">Carryout</label>
      </fieldset>
    </div>
  )
}