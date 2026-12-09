"use server";

import { auth } from "@/app/lib/auth/auth";
import { headers } from "next/headers";
import { db } from "@/app/db/drizzle";
import * as schemas from "@/app/db/schema.db"
import { FormState } from "@/app/lib/definitions";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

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

  const line1 = formData.get("line1") as string;
  const line2 = formData.get("line2") as string;
  const city = formData.get("city") as string;
  const state = formData.get("state") as string;
  const zipCode = formData.get("zipCode") as string;

  if (!line1 || !city || !state || !zipCode) {
    return { error: "Please fill out all required fields", success: false };
  }
  try {
    await db.transaction(async (tx) => {
      if (line2) {
        await tx.insert(schemas.address).values({ line1, line2, city, state, zipCode, userId })
      } else {
        await tx.insert(schemas.address).values({ line1, city, state, zipCode, userId })
      }
    })
  } catch (error) {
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
      return { error: "Could not update address. Please try again.", success: false };
    }

  } catch (error) {
    return { error: "Could not delete address. Please try again.", success: false };
  }
  revalidatePath("/checkout");
}