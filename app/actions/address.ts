"use server";

import { auth } from "@/app/lib/auth/auth";
import { headers } from "next/headers";
import { db } from "@/app/db/drizzle";
import * as schemas from "@/app/db/schema.db"
import { AddressInsertSchema, FormState } from "@/app/lib/definitions";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import z from "zod";

export const getUserSession = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
    query: {
      disableCookieCache: true
    }
  });
  if (!session) {
    throw new Error("No user found. Please log in.");
  }
  console.log(`Hello user ${session.user.id}`);
  return session;
}
/*TODO PR2 Look into returning the formData back with a "success: false" so that if the server action isn't completed,
like if the zipCode is not correct, the whole form isn't blown away and the user has to enter everything in again.*/
export async function createAddress(prevState: FormState, formData: FormData): Promise<FormState> {
  const userSession = await getUserSession();
  const userId = userSession.user.id;

  const parsedAddress = AddressInsertSchema.safeParse({
    line1: formData.get("line1"),
    line2: formData.get("line2"),
    city: formData.get("city"),
    state: formData.get("state"),
    zipCode: formData.get("zipCode"),
    userId
  });

  if (!parsedAddress.success) {
    /*NOTE Might need to change this as I start working on zod validation at the schema level (individual error
    messages, etc.).*/
    console.error("Zod validation failed:", z.prettifyError(parsedAddress.error));
    return { error: "Please fill out all required fields", success: false };
  }
  console.log("success: true - parsedAddress.data is", parsedAddress.data);

  try {
    await db.insert(schemas.address).values({
      ...parsedAddress.data,
      userId
    })
  } catch (error) {
    console.error("DB insert failed:", error);
    return { error: "Failed to save address. Please try again.", success: false };
  }
  revalidatePath("/checkout");
  return { success: true };
}

// NOTE Soft deletes address by toggling "is_active" to false. No addresses are ever hard deleted for records.
export async function deleteAddress(addressId: string) {
  const userSession = await getUserSession();
  const userId = userSession.user.id;

  try {
    const [inactiveAddress] = await db.update(schemas.address).set({ isActive: false }).where(and(eq(schemas.address.id, addressId), eq(schemas.address.userId, userId), eq(schemas.address.isActive, true))).returning({ id: schemas.address.id });

    if (!inactiveAddress) {
      return { error: "Could not delete address. Please try again.", success: false };
    }

  } catch (error) {
    return { error: "Could not delete address. Please try again.", success: false };
  }
  revalidatePath("/checkout");
}