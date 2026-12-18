import "server-only";
import { Transaction, UserIdAndSessionId } from "@/app/lib/definitions";
import * as schemas from "@/app/db/schema.db";
import { and, eq } from "drizzle-orm";
import { auth } from "@/app/lib/auth/auth";
import { headers } from "next/headers";

/*NOTE "server-only" will prevent anything from this file from being imported to non-server components/server actions
(ie, client components). This is just an extra guard rail to keep these functions from being imported into files they
shouldn't be and causing security issues. */

/*TODO PR3 Think about renaming this function based on its purpose (there are others with this same name
elsewhere. Think about whether they can/should be merged into one or if they should remain separate). */
export async function getUserSessionForCart() {
  const session = await auth.api.getSession({
    headers: await headers()
  });
  // console.log(`Hello user ${session.user.id}`);
  return session;
}


// Hard delete of cart entry, which will cascade delete associated cart_item/cart_item_modifier entries.
/*NOTE I'm getting the userId in this function in case I end up using it in more that just when the cart gets deleted
when placing an order. I may not ever use it elsewhere, but until I decide fully I'll code it like this. The one extra
query is not going to hurt anything in this case. */
export async function deleteCart(tx: Transaction) {
  console.log("Deleting cart...");

  /*TODO Move this user/session check outside of this function and into the server action wrapper,
    and pass it down into this function. (Refactor other functions this way as well). */
  const userIdAndSessionId = await getUserSessionForCart();
  if (!userIdAndSessionId) {
    throw new Error("USER_NOT_FOUND");
  }
  /*TODO PR2 Did I mean to leave this `and` in here? */
  const [deletedCart] = await tx.delete(schemas.cart).where(and(eq(schemas.cart.userId, userIdAndSessionId.user.id))).returning();
  console.log("deletedCart is", deletedCart);

  if (!deletedCart) {
    throw new Error("CART_ALREADY_PROCESSED");
  }

  return deletedCart;
}

export async function deleteCartItem(userIdAndSessionId: UserIdAndSessionId, cartItemId: number, tx: Transaction) {
  console.log("Deleting cartItem...");

  const [cart] = await tx
    .select({ id: schemas.cart.id })
    .from(schemas.cart)
    .where(eq(schemas.cart.userId, userIdAndSessionId.userId))
    .limit(1);

  if (!cart) {
    throw new Error("CART_NOT_FOUND");
  }

  const [deletedCartItem] = await tx
    .delete(schemas.cartItem)
    .where(
      and(
        eq(schemas.cartItem.id, cartItemId),
        eq(schemas.cartItem.cartId, cart.id)
      )
    )
    .returning({ id: schemas.cartItem.id });

  if (!deletedCartItem) {
    throw new Error("CART_ITEM_NOT_FOUND");
  }

  return deleteCartItem;

  // const [deletedCartItem] = await tx.delete(schemas.cartItem).where(and(eq(schemas.cart.userId, userIdAndSessionId.user.id), eq(schemas.cartItem.id, cartItemId)))
}