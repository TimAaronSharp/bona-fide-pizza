"use client";

import { createAddress, updateAddress } from "@/app/actions/address";
import type { AddressLocal, FormState } from "@/app/lib/definitions";
import { useActionState, useEffect } from "react";

/*TODO PR1 Implement optional initialData prop so this form can be used for editing address as well (though on the
backend the address itself will not be changed. It's "isActive" field will be set to false and a new address created for
accurate record keeping purposes).*/

/*NOTE onSuccess is optional in case I decide to use this form component elsewhere that does not require it. Not sure
if I'll need it or not, but leaving for now in case as it does not hurt anything. */
export function AddressForm({ initialData, onSuccess }: { initialData?: AddressLocal, onSuccess?: () => void }) {
  const initialState: FormState = {
    error: null,
    success: false
  }

  const action = initialData ? updateAddress.bind(null, initialData.id) : createAddress;

  // if(initialData){
  //   const updateAddressById = updateAddress.bind(null, initialData.id);
  // }

  const [state, formAction, isPending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.success) {
      onSuccess?.();
    }
  }, [state.success, onSuccess]);

  return (
    <form action={formAction}>
      <label htmlFor="create-address-line1">Line 1: </label>
      <input type="text" id="create-address-line1" name="line1" defaultValue={initialData?.line1} required />

      <label htmlFor="create-address-line2">Line 2: </label>
      <input type="text" id="create-address-line2" name="line2" defaultValue={initialData?.line2 ?? ""} />

      <label htmlFor="create-address-city">City: </label>
      <input type="text" id="create-address-city" name="city" defaultValue={initialData?.city} required />

      <label htmlFor="create-address-state">State: </label>
      <input type="text" id="create-address-state" name="state" defaultValue={initialData?.state} required />

      <label htmlFor="create-address-zip-code">Zip Code: </label>
      <input type="text" id="create-address-zip-code" name="zipCode" defaultValue={initialData?.zipCode} required />

      <button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Add Address"}</button>
    </form>
  )
}



// const [line1, setLine1] = useState("");
// const [line2, setLine2] = useState("");
// const [city, setCity] = useState("");
// const [state, setState] = useState("");
// const [zipCode, setZipCode] = useState("");

// const handleLine1 = (e: ChangeEvent<HTMLInputElement>) => {
//   setLine1(e.target.value);
// }

// const handleLine2 = (e: ChangeEvent<HTMLInputElement>) => {
//   setLine2(e.target.value);
// }

// const handleCity = (e: ChangeEvent<HTMLInputElement>) => {
//   setCity(e.target.value);
// }

// const handleState = (e: ChangeEvent<HTMLInputElement>) => {
//   setState(e.target.value);
// }

// const handleZipCode = (e: ChangeEvent<HTMLInputElement>) => {
//   setZipCode(e.target.value);
// }

// function handleCreateAddress(){
//   createAddress(line1, line2, city, state, zipCode);
//   setLine1("");
//   setLine2("");
//   setCity("");
//   setState("");
//   setZipCode("");
// }