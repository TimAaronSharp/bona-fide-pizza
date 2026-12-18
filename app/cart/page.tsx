import Link from "next/link";
import { queryCartEntries } from "../actions/cart";
import { getUserSessionForCart } from "@/app/lib/utility/cart.server";
import { db } from "@/app/db/drizzle";
import * as schemas from "@/app/db/schema.db";
import { and, asc, eq, inArray } from "drizzle-orm";
import { DensityDisplay, ShoppingCartItem } from "@/app/lib/definitions";
import z from "zod";
import { CartItem } from "@/app/ui/components/cart-item";

const DENSITY_CODE_DISPLAY: Record<DensityDisplay, string> = {
  r: "no",
  l: "light",
  n: "add",
  e: "extra"
};

const DensitySignatureEnum = z.enum([
  "r",
  "l",
  "n",
  "e"
]);

const SignaturePieceSchema = z.object({
  id: z.number(),
  density: DensitySignatureEnum
});

type SignaturePiece = z.infer<typeof SignaturePieceSchema>;

function translateSignature(customizationSignature: string, ingredientsMap: Map<number, string>) {
  const rawSignatureArray = customizationSignature.split("_").slice(2);
  const modifierTokens: SignaturePiece[] = [];
  for (let i = 0; i < rawSignatureArray.length; i += 2) {
    const parsed = SignaturePieceSchema.safeParse({
      id: Number(rawSignatureArray[i + 1]),
      density: rawSignatureArray[i]
    });
    if (parsed.success) {
      modifierTokens.push(parsed.data);
    }
  }
  return modifierTokens.map((token) => {
    const ingredientName = ingredientsMap.get(token.id);
    if (!ingredientName) {
      return "";
    }
    return ingredientName.startsWith("No ")
      ? ingredientName
      : `${DENSITY_CODE_DISPLAY[token.density]} ${ingredientName}`;
  })
    .filter(Boolean)
    .join(", ");
}

export default async function CartPage() {
  /*DENSITY_CODE_DISPLAY and DensitySignatureEnum are for translating the customizationSignature into a user-friendly, readable
  string to display with each cartItem if it has any modifiers. */

  const image = schemas.image;

  const userSession = await getUserSessionForCart();
  console.log("userSession is", userSession);

  const cartEntries = await queryCartEntries();
  const translatedSignatures: string[] = []

  if (!userSession) {
    return <h1>Please log in to see your shopping cart.</h1>;
  }

  const shoppingCart = await db.transaction(async (tx) => {

    try {
      const [cart] = await tx.select({ id: schemas.cart.id }).from(schemas.cart).where(eq(schemas.cart.userId, userSession.user.id)).limit(1);

      if (!cart) {
        throw new Error("Cart not found.");
      }

      console.log("cart is", cart);
      /*TODO PR3 Refactor these select queries to use getColumns to be cleaner (check [product]/page.tsx) */
      /*NOTE You moved the .where() to the end of the query. Don't think that should affect it but double check. */
      const cartItemsWithDetails = await tx.select({
        cartItemId: schemas.cartItem.id,
        qty: schemas.cartItem.qty,
        unitPrice: schemas.cartItem.unitPrice,
        customizationSignature: schemas.cartItem.customizationSignature,
        productId: schemas.cartItem.productId,
        productName: schemas.product.name,
        imgId: schemas.product.imgId,
        imgSrc: schemas.image.src,
        imgAlt: schemas.image.alt,
        imgWidth: schemas.image.width,
        imgHeight: schemas.image.height
      }).from(schemas.cartItem)
        .innerJoin(schemas.product, eq(schemas.product.id, schemas.cartItem.productId))
        .innerJoin(schemas.image, eq(schemas.image.id, schemas.product.imgId))
        .where(eq(schemas.cartItem.cartId, cart.id));

      if (cartItemsWithDetails.length === 0) {
        throw new Error("Shopping cart has no items.");
      }

      const cartItemIds: number[] = [];
      cartItemsWithDetails.forEach((item) => {
        cartItemIds.push(item.cartItemId);
      });

      const modifiers = await tx
        .select({
          cartItemId: schemas.cartItemModifier.cartItemId,
          ingredientId: schemas.cartItemModifier.ingredientId,
          modifierType: schemas.cartItemModifier.modifierType,
          modifierPrice: schemas.cartItemModifier.modifierPrice,
          ingredientName: schemas.ingredient.name
        })
        .from(schemas.cartItemModifier)
        .innerJoin(schemas.ingredient, eq(schemas.cartItemModifier.ingredientId, schemas.ingredient.id))
        .where(inArray(schemas.cartItemModifier.cartItemId, cartItemIds))
        .orderBy(asc(schemas.cartItemModifier.cartItemId));

      console.log("modifiers is", modifiers);

      // if (modifiers.length > 0) {
      //   const ingredientIds: number[] = [];
      //   modifiers.forEach((mod) => {
      //     ingredientIds.push(mod.ingredientId);
      //   });

      //   const ingredientsQuery = await tx
      //     .select({ id: schemas.ingredient.id, name: schemas.ingredient.name })
      //     .from(schemas.ingredient)
      //     .where(inArray(schemas.ingredient.id, ingredientIds));
      //   console.log("ingredientsQuery is", ingredientsQuery);
      //   // const ingredientsMapper = new Map(ingredientsQuery.map((ingredient) => [ingredient.id, ingredient.name]));
      //   ingredientsQuery.forEach((ingredient) => {
      //     ingredients.push(ingredient);
      //   });
      // }

      const ingredientsMap = new Map(modifiers.map((mod) => [mod.ingredientId, mod.ingredientName]))

      return { cartItemsWithDetails, ingredientsMap };
    } catch (error) {
      console.error("❌ Could not get retrieve shopping cart.", error);
    }
  });

  if (!shoppingCart) {
    return (
      <div>
        <h1>Hi {userSession.user.name}</h1>
        <p>Your shopping cart is empty.</p>
      </div>
    );
  }

  const shoppingCartItems: ShoppingCartItem[] = shoppingCart.cartItemsWithDetails.map((item) => ({
    cartItemId: item.cartItemId,
    qty: item.qty,
    unitPrice: item.unitPrice,
    productName: item.productName,
    imgSrc: item.imgSrc,
    imgAlt: item.imgAlt,
    imgWidth: item.imgWidth,
    imgHeight: item.imgHeight,
    translatedSignature: translateSignature(item.customizationSignature, shoppingCart.ingredientsMap),
  }));


  // if (shoppingCart?.ingredientsMap) {

  // }
  console.log("shoppingCart is", shoppingCart);
  // if (shoppingCart?.cartItems[2]) {
  //   console.log("signatureArray in translateSignature() is", translateSignature(shoppingCart.cartItems[2].customizationSignature));
  // }

  shoppingCart.ingredientsMap.forEach((ingredient) => {
    console.log(`ingredient name: ${ingredient}`);
  });


  return (
    <>
      {!userSession.user.name && (
        <h1>Please login to see your shopping cart.</h1>
      )}
      {userSession.user.name && (
        <div>
          <h1>Hi {userSession.user.name}</h1>
          {shoppingCartItems.map((item) => (
            <CartItem cartItem={item} key={item.cartItemId} />
          ))}
        </div>
      )}

      <Link key='Checkout' href='checkout'>
        <button>Proceed to Checkout</button>
      </Link>
    </>
  )
}