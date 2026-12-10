import Link from "next/link";
import { queryCartEntries } from "../actions/cart";
import { getUserSessionForCart } from "@/app/lib/utility/cart.server";

export default async function CartPage() {

  const userSession = await getUserSessionForCart();
  console.log("userSession is", userSession);

  const cartEntries = await queryCartEntries();

  // const cart = await db
  //   .select()
  //   .from(schemas.cart)
  //   .where(eq(schemas.cart.userId, userSession.user.id))
  //   .innerJoin(schemas.cartItem, eq(schemas.cartItem.cartId, schemas.cart.id))
  //   .innerJoin(schemas.cartItemModifier, eq(schemas.cartItemModifier.cartItemId, schemas.cartItem.id));

  // console.log("cart is", cart);
  return (
    <>
      {!userSession?.user.name && (
        <h1>Please login to see your shopping cart.</h1>
      )}
      {userSession?.user.name && (
        <div>
          <h1>Hi {userSession?.user.name}</h1>

        </div>
      )}

      <Link key='Checkout' href='checkout'>
        <button>Proceed to Checkout</button>
      </Link>
    </>
  )
}