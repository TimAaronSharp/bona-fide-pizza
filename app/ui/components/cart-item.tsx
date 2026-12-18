import { ShoppingCartItem } from "@/app/lib/definitions";
import Image from "next/image.js";
import "@/app/cart/cart.css"


export function CartItem({ cartItem }: { cartItem: ShoppingCartItem }) {
  const { cartItemId, qty, unitPrice, translatedSignature, productName, imgSrc, imgAlt, imgWidth, imgHeight } = cartItem;
  return (
    <div className="flex items-center">
      {/*Decide if you are going to refactor ShoppingCartItem to just src, alt, etc., to be able to destruct. */}
      <Image className="item-image" src={cartItem.imgSrc} alt={cartItem.imgAlt} width={cartItem.imgWidth} height={cartItem.imgHeight} />
      <span>Cart Item Id: {cartItemId} </span>
      <span>Product: {productName} </span>
      <span>Qty: {qty} </span>
      <span>Price: ${(unitPrice * qty) / 100} </span>
      <p>{translatedSignature}</p>
    </div>
  )
}