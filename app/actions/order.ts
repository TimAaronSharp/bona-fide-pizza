"use server";

import { headers } from "next/headers";
import { auth } from "@/app/lib/auth/auth";
import { DbCartItemModifierSchemaType, DbCartItemSchemaType, DbIntIdSeedSchemaType, DbOrderItemModifierSchemaType, DbOrderItemSchemaType, DbOrderItemSeedSchemaType, FormState, IngredientIdAndDensity, Transaction, UserIdAndSessionId } from "@/app/lib/definitions";
import { CartEntries, getCart, queryCartEntries } from "@/app/actions/cart";
import { db } from "@/app/db/drizzle";
import * as schemas from "@/app/db/schema.db";
import { and, eq, inArray } from "drizzle-orm";


async function getUserSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
    query: {
      disableCookieCache: true
    }
  });
  if (!session) {
    throw new Error("No user found. Please log in.");
  }
  console.log(`Hello user ${session?.user.id}`);
  return session;
}
/*NOTE Order table currently does not support guest orders, but leaving sessionId in for when it does. */
export async function addToOrderAction(prevState: FormState, formData: FormData): Promise<FormState> {
  console.log("Beginning add to order action...");
  const userSession = await getUserSession();
  // console.log("userSession is", userSession);
  const userIdAndSessionId: UserIdAndSessionId = {
    userId: userSession.user.id,
    sessionId: userSession.session.id
  }

  // console.log("selectedAddress is", selectedAddress);

  const cartEntries = await queryCartEntries();
  if (!cartEntries) {
    return { error: "Could not successfully query cart entries.", success: false };
  }

  await createOrder(userIdAndSessionId, cartEntries, formData);

  return { success: true };
}

export async function createOrder(userIdAndSessionId: UserIdAndSessionId, cartEntries: CartEntries, formData: FormData) {
  console.log("Creating order...");
  const selectedAddress = Number(formData.get("address-selection-group"));
  const cart = await getCart();
  // console.log("cart from createOrder is", cart);

  /*TODO PR3 Look at narrowing this down earlier. */
  if (cart) {
    if (userIdAndSessionId.userId !== cart.userId) {
      return { error: "User id does not match user id of cart. Cannot place order.", success: false };
    }
  }

  try {
    await db.transaction(async (tx) => {
      const [order] = await tx.select({ id: schemas.order.id }).from(schemas.order).where(eq(schemas.order.userId, userIdAndSessionId.userId)).limit(1);
      // console.log("found [order] is", order)
      if (!order) {
        const [newOrder] = await tx.insert(schemas.order).values({ userId: userIdAndSessionId.userId, addressId: selectedAddress, orderStatus: "In Progress" }).returning({ id: schemas.order.id });
        console.log("Created newOrder, id is:", newOrder.id);
        /*TODO PR3 Look into type narrowing down earlier so you don't need to do a null check here. */
        if (cartEntries !== null && cartEntries.queriedCartItems.length > 0) {
          createOrderItem(newOrder.id, cartEntries, tx);
        }
      }
      /*TODO PR2 Ponder if an else is needed here, for if an order already exists (it shouldn't but just in case). */
    })
  } catch (error) {
    return { error: "Could not place order. Please try again", success: false };
  }

}

export async function createOrderItem(orderId: number, cartEntries: CartEntries, tx: Transaction) {
  console.log("Creating order_item...");
  try {
    if (cartEntries && cartEntries.queriedCartItems.length > 0) {
      // const cartItemIds: number[] = [];
      const cartItems: DbCartItemSchemaType[] = cartEntries.queriedCartItems;
      const cartItemModifiers: DbCartItemModifierSchemaType[] = cartEntries.queriedCartItemModifiers;
      // const itemsToInsert: DbOrderItemSeedSchemaType[] = [];
      /*TODO PR2 Think about querying the orderItem table to see if an orderItem already exists, and if it does if doing
      something like merging them together with the cartItems you will be using to create orderItems somehow, or maybe
      delete the cartItems by using the found orderItem id before they get inserted? Think about how it might happen
      that an orderItem might already exist. It might not generally happen organically, but could still require a
      safeguard in the event of unforeseen consequences.*/

      // cartEntries.queriedCartItems.forEach((cartItem) => {
      //   cartItemIds.push(cartItem.id);
      // });
      // console.log("cartEntries.queriedCartItems is", cartEntries.queriedCartItems);
      // cartItems.forEach((item) => {
      //   itemsToInsert.push({
      //     productId: item.productId,
      //     quantity: item.quantity,
      //     unitPrice: item.unitPrice,
      //     customizationSignature: item.customizationSignature,
      //     orderId
      //   })
      // });
      // console.log("itemsToInsert is", itemsToInsert);

      // const queriedOrderItems: DbOrderItemSchemaType[] = await tx.select().from(schemas.orderItem).where(eq(schemas.orderItem.orderId, orderId));

      /*NOTE Will sequentially insert orderItems individually, then find the appropriate cartItemModifiers based on the cartItem.id,
      create new DbOrderItemModifierSchemaType objects, and pass them down to "createOrderItemModifier()" for bulk insertion. I plan
      on refactoring later so that "createOrderItem()" can go back to bulk inserts. */
      for (const item of cartItems) {
        const [insertedOrderItem] = await tx
          .insert(schemas.orderItem)
          .values({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            customizationSignature: item.customizationSignature,
            orderId
          })
          .returning({ id: schemas.orderItem.id });
        const matchingModifiers = cartItemModifiers.filter((mod) => mod.cartItemId === item.id)
        const orderItemModifiersToInsert: DbOrderItemModifierSchemaType[] = [];

        if (matchingModifiers.length > 0) {
          matchingModifiers.forEach((mod) => {
            orderItemModifiersToInsert.push({
              ingredientId: mod.ingredientId,
              modifierType: mod.modifierType,
              modifierPrice: mod.modifierPrice,
              orderItemId: insertedOrderItem.id
            })
          });
          createOrderItemModifier(orderItemModifiersToInsert, tx);
        }
        // console.log("cartItemModifiers filters to be", matchingModifiers);
        // console.log("orderItemModifiersToInsert becomes", orderItemModifiersToInsert);

        // const orderItemModifierToInsert = c
      }


      // const insertedOrderItemIds = await tx.insert(schemas.orderItem).values(itemsToInsert).returning({ id: schemas.orderItem.id });
      // console.log("insertedOrderItemIds returned", insertedOrderItemIds);
      /*TODO PR3 There needs to be a better way to do this than extracting the ids from the objects into an array. Think
      about how to do this. */
      // const orderItemIdArray: number[] = [];
      // insertedOrderItemIds.forEach((itemId) => {
      //   orderItemIdArray.push(itemId.id);
      // })
      // createOrderItemModifier(orderItemIdArray, cartItemModifiers, tx);
    }

    // cartEntries.queriedCartItems.forEach((cartItem) => {
    //   const orderItem = tx.select().from(schemas.orderItem).where(and(eq(schemas.orderItem.customizationSignature, cartItem.customizationSignature), eq(schemas.order.id, orderId)));

    // })
    // }
  } catch (error) {
    console.error("❌ Could not insert order items", error);
  }
}

export async function createOrderItemModifier(orderItemModifiers: DbOrderItemModifierSchemaType[], tx: Transaction) {
  console.log("Creating order_item_modifier...");

  try {
    const insertedOrderItemModifiers = await tx.insert(schemas.orderItemModifier).values(orderItemModifiers);
  } catch (error) {
    console.error("❌ Could not insert order item modifiers", error);
  }
}