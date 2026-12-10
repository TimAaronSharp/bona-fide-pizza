"use server";

import { headers } from "next/headers";
import { auth } from "@/app/lib/auth/auth";
import { DbCartItemModifierSchemaType, DbCartItemSchemaType, DbIntIdSeedSchemaType, DbOrderItemModifierSchemaType, DbOrderItemSchemaType, DbOrderItemSeedSchemaType, DbOrderSeedSchema, FormState, IngredientIdAndDensity, Transaction, UserIdAndSessionId, UUIDSchema, UUIDSchemaType } from "@/app/lib/definitions";
import { CartEntries, getCart, queryCartEntries } from "@/app/actions/cart";
import { db } from "@/app/db/drizzle";
import * as schemas from "@/app/db/schema.db";
import { and, eq, inArray } from "drizzle-orm";
import { deleteCart } from "@/app/lib/utility/cart.server";
import z from "zod";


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
  console.log("userIdAndSessionId.userId is", userIdAndSessionId.userId);

  // console.log("parsedAddress is", selectedAddress);

  const cartEntries = await queryCartEntries();
  if (!cartEntries) {
    return { error: "Could not successfully query cart entries.", success: false };
  }

  await createOrder(userIdAndSessionId, cartEntries, formData);

  return { success: true };
}

export async function createOrder(userIdAndSessionId: UserIdAndSessionId, cartEntries: CartEntries, formData: FormData) {
  console.log("Creating order...");
  console.log("userId is", userIdAndSessionId.userId);

  const rawAddressId = formData.get("address-selection-group");
  const addressId = rawAddressId ? String(rawAddressId) : null;

  const parsedOrder = DbOrderSeedSchema.safeParse({
    userId: userIdAndSessionId.userId,
    addressId,
    fulfillmentType: formData.get("address-selection-group") ? "delivery" : "carryout",
    orderStatus: "pending"
  });

  if (!parsedOrder.success) {
    console.error(z.prettifyError(parsedOrder.error));
    return { error: "Could not place order. Please try again", success: false };
  }

  console.log("parsedOrder is", parsedOrder);

  const cart = await getCart();
  console.log("cart from createOrder is", cart);

  /*TODO PR3 Look at narrowing this down earlier. */
  if (!cart || cart.userId !== userIdAndSessionId.userId) {
    return { error: "Could not verify cart. Cannot place order.", success: false };
  }
  if (!cartEntries || cartEntries.queriedCartItems.length === 0) {
    return { error: "Your cart is empty.", success: false }
  }

  try {
    await db.transaction(async (tx) => {

      const [newOrder] = await tx.insert(schemas.order).values(parsedOrder.data).returning({ id: schemas.order.id });
      // console.log("Created newOrder, id is:", newOrder.id);
      /*TODO PR3 Look into type narrowing down earlier so you don't need to do a null check here. */
      if (cartEntries !== null && cartEntries.queriedCartItems.length > 0) {
        await createOrderItem(newOrder, cartEntries, tx);
      }
      await deleteCart(tx);
      /*TODO PR2 Ponder if an else is needed here, for if an order already exists (it shouldn't but just in case). */
    })
  } catch (error) {
    if (error instanceof Error && error.message === "CART_ALREADY_PROCESSED") {
      return { success: false, error: "This order has already been placed." };
    }
    return { success: false, error: "Something went wrong placing your order." };
  }
}

export async function createOrderItem(orderId: UUIDSchemaType, cartEntries: CartEntries, tx: Transaction) {
  console.log("Creating order_item...");
  try {
    if (cartEntries && cartEntries.queriedCartItems.length > 0) {
      // const cartItemIds: number[] = [];
      const parsedOrderId = UUIDSchema.safeParse(orderId);
      const cartItems: DbCartItemSchemaType[] = cartEntries.queriedCartItems;
      const cartItemModifiers: DbCartItemModifierSchemaType[] = cartEntries.queriedCartItemModifiers;

      if (!parsedOrderId.success) {
        return { error: "Could not validate order id. Please try again", success: false };
      }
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
      //     qty: item.qty,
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
            qty: item.qty,
            unitPrice: item.unitPrice,
            customizationSignature: item.customizationSignature,
            orderId: parsedOrderId.data.id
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