"use client";

import { ShoppingCartItem } from "@/app/lib/definitions";
import Image from "next/image.js";
import "@/app/cart/cart.css"
import { useState, useTransition } from "react";
import { deleteCartItemAction } from "@/app/actions/cart";


export function CartItem({ cartItem }: { cartItem: ShoppingCartItem }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const res = await deleteCartItemAction(cartItem.cartItemId);
      if (res?.error) {
        console.error("Error: ", res?.error)
      }
    })
  }

  return (
    <div className="flex items-center">
      {/*Decide if you are going to refactor ShoppingCartItem to just src, alt, etc., to be able to destruct. */}
      <Image className="item-image" src={cartItem.imgSrc} alt={cartItem.imgAlt} width={cartItem.imgWidth} height={cartItem.imgHeight} />
      <span>Cart Item Id: {cartItem.cartItemId} </span>
      <span>Product: {cartItem.productName} </span>
      <span>Qty: {cartItem.qty} </span>
      <span>Price: ${(cartItem.unitPrice * cartItem.qty) / 100} </span>
      <p>{cartItem.translatedSignature}</p>
      <div>
        <button type="button" onClick={handleDelete} disabled={isPending}>{isPending ? "Removing..." : "Remove"}</button>
      </div>
    </div>
  )
}