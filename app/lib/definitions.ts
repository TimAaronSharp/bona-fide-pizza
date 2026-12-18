import z from "zod";
import { db } from "@/app/db/drizzle";

/*TODO PR3 Reorganize schemas and types (likely schema followed by type. I thought having schemas grouped together and
types grouped together made sense but there are so many now it is a hassle to keep things straight). */

// export const DbProductSchema = z.object({
//   link: z.object({
//     paramName: z.string(),
//     href: z.string()
//   }),
//   image: z.object({
//     src: z.string(),
//     alt: z.string(),
//     width: z.number(),
//     height: z.number()
//   }),
//   product: z.object({
//     id: z.number(),
//     name: z.string(),
//     description: z.string(),
//     category: z.string()
//   })
// });

// #region db zod schemas

// #region -- DbImageSchemas

// TODO PR1 MAKE ALL SCHEMAS MATCH UP WITH THE UPDATED DRIZZLE SCHEMAS (isActive, deletedAt, etc.).
/* TODO PR3 See if there is a way to create a "CommonOmit" schema that you can use in place of writing the full omit 
for every seedSchema.*/

export const ProductCategoryEnum = z.enum([
  "custom_pizza",
  "specialty",
  "bread",
  "chicken",
  "pasta",
  "sandwich",
  "salad",
  "dessert",
  "drinks"
]);

export const IngredientCategoryEnum = z.enum([
  "crust",
  "crust_seasoning",
  "sauce",
  "mozzarella",
  "meat",
  "veggies_n_more",
  "cheese"
]);

export const OrderStatusEnum = z.enum([
  "pending",
  "in progress",
  "complete",
  "canceled"
]);

export type OrderStatusEnumType = z.infer<typeof OrderStatusEnum>;

export const OrderFulfillmentTypeEnum = z.enum([
  "delivery",
  "carryout"
]);

export type OrderFulfillmentEnumType = z.infer<typeof OrderFulfillmentTypeEnum>;

export const UUIDSchema = z.object({
  id: z.uuid()
});

export type UUIDSchemaType = z.infer<typeof UUIDSchema>;

export const DbImageSchema = z.object({
  id: z.number(),
  src: z.string(),
  alt: z.string(),
  width: z.number(),
  height: z.number(),
  isActive: z.boolean(),
  creatorId: z.string(),
  updaterId: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable()
});

export const DbImageSeedSchema = DbImageSchema.omit({
  id: true,
  isActive: true,
  updaterId: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true
});

// #endregion

// #region -- DbMenuCategorySchemas

export const DbMenuCategorySchema = z.object({
  id: z.number(),
  name: z.string(),
  href: z.string(),
  imgId: z.number().nullable(),
  isActive: z.boolean(),
  creatorId: z.string(),
  updaterId: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable()
});

export const DbMenuCategorySeedSchema = DbMenuCategorySchema.omit({
  id: true,
  isActive: true,
  updaterId: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true
});

// #endregion

// #region -- DbProductSchemas

export const DbProductSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  category: ProductCategoryEnum,
  href: z.string(),
  paramName: z.string(),
  imgId: z.number(),
  price: z.number(),
  isActive: z.boolean(),
  creatorId: z.string(),
  updaterId: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable()
});

export const DbProductSeedSchema = DbProductSchema.omit({
  id: true,
  isActive: true,
  updaterId: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true
});

// #endregion

// #region -- DbIngredientSchemas

// NOTE May need/want to add "isActive" property to match db schema config for admin dashboard (to alter active menu)?
export const DbIngredientSchema = z.object({
  id: z.number(),
  name: z.string(),
  category: IngredientCategoryEnum,
  imgId: z.number().nullable(),
  price: z.number(),
  isActive: z.boolean(),
  creatorId: z.string(),
  updaterId: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable()
});

export const DbIngredientSeedSchema = DbIngredientSchema.omit({
  id: true,
  isActive: true,
  updaterId: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true
});

// #endregion

// #region -- DbProductIngredientSchemas

/* TODO PR1 Should you actually need/want "isActive/deletedAt" for this? (After think about it, I believe yes, because
in the event that a topping would no longer be offered (maybe a temp promotional topping, or simply a discontinued
topping) you would still want to have them for records (like a user looking up their order history).*/
export const DbProductIngredientSchema = z.object({
  productId: z.number(),
  ingredientId: z.number(),
  creatorId: z.string(),
  updaterId: z.string().nullable(), // NOTE May change my mind on this. Might just delete/create new entries when updating?
  createdAt: z.date(),
  updatedAt: z.date()
});

export const DbProductIngredientSeedSchema = DbProductIngredientSchema.omit({
  updaterId: true,
  createdAt: true,
  updatedAt: true
});

// #endregion

// #region -- DbUserSchemas

export const DbUserSchema = z.object({
  id: z.string().trim().regex(/^[a-zA-Z0-9]{32}$/, "Invalid ID format"),
  name: z.string(),
  email: z.string(),
  emailVerified: z.boolean(),
  image: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  role: z.string(),
  banned: z.boolean(),
  banReason: z.string(),
  banExpires: z.date(),
  firstName: z.string(),
  lastName: z.string()
});

// TODO PR3 Make UserSeedSchema.

// #endregion

// #region -- DbBaseItemSchemas

// Base schema used for both DbOrderItemSchema and DbCartItemSchema
export const DbBaseItemSchema = z.object({
  id: z.number(),
  productId: z.number(),
  qty: z.number(),
  unitPrice: z.number(),
  customizationSignature: z.string(),
  createdAt: z.date(),
  updatedAt: z.date()
});

export const DbBaseItemModifierSchema = z.object({
  ingredientId: z.number(),
  modifierType: z.string(),
  modifierPrice: z.number()
});

// #endregion

// #region -- DbOrderSchemas

/*NOTE This schema/type is for the orders that are returned after they have been seeded (which includes the order.id),
DbOrderSeedSchema is basically the same except this has id, createdAt, and updatedAt since they will be included in the
returned orders. May come back to this in a refactor later on and decide there is a better way to do this/name things,
but for now I'm leaving them as is to keep making progress elsewhere.*/
export const DbBaseOrderSchema = z.object({
  id: z.uuid(),
  userId: z.string().trim().regex(/^[a-zA-Z0-9]{32}$/, "Invalid ID format"),
  orderStatus: OrderStatusEnum,
  createdAt: z.date(),
  updatedAt: z.date()
})

export const DbOrderSchema = z.discriminatedUnion("fulfillmentType", [
  DbBaseOrderSchema.extend({
    fulfillmentType: z.literal("delivery"),
    addressId: z.uuid(),
  }),
  DbBaseOrderSchema.extend({
    fulfillmentType: z.literal("carryout"),
    addressId: z.null()
  })
]);

export const OrderSeedBaseSchema = z.object({
  userId: z.string().trim().regex(/^[a-zA-Z0-9]{32}$/, "Invalid ID format"),
  orderStatus: OrderStatusEnum
})
/*TODO PR1 Look into adding that trim/transform for the addressIds so that if the form sends up an empty string it will
convert to null (also look into if you can have the formData send up null, or if it has to be an empty string.*/
export const DbOrderSeedSchema = z.discriminatedUnion("fulfillmentType", [
  OrderSeedBaseSchema.extend({
    fulfillmentType: z.literal("delivery"),
    addressId: z.uuid(),
  }),
  OrderSeedBaseSchema.extend({
    fulfillmentType: z.literal("carryout"),
    addressId: z.null(),
  }),
]);

// #endregion

// #region -- DbOrderItemSchemas

export const DbOrderItemSchema = DbBaseItemSchema.extend({
  orderId: z.uuid(),
});

export const DbOrderItemSeedSchema = DbOrderItemSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

// #endregion

// #region -- DbOrderItemModifierSchemas

export const DbOrderItemModifierSchema = DbBaseItemModifierSchema.extend({
  orderItemId: z.number()
});

// #endregion

// #region -- DbCartSchemas

export const DbCartSchema = z.object({
  id: z.number(),
  userId: z.string(),
  sessionId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date()
});

// TODO PR3 Should I make a DbCartSeedSchema?

// #endregion

// #region -- DbCartItemSchemas

export const DbCartItemSchema = DbBaseItemSchema.extend({
  cartId: z.number(),
});

// #endregion

// #region -- DbCartItemModifierSchemas

export const DbCartItemModifierSchema = DbBaseItemModifierSchema.extend({
  cartItemId: z.number()
});

// #endregion

// #region -- DbAddressSchemas
/*NOTE Addresses themselves should not actually be updatable. If they are updated that means their "isActive" will be
set to "false" and a new address will be created. "updatedAt" will be updated when this happens, though. */
export const DbAddressSchema = z.object({
  id: z.uuid(),
  line1: z.string(),
  line2: z.string().trim().nullable().transform((val) => (val === "" ? null : val)),
  city: z.string(),
  state: z.string(),
  zipCode: z.string(),
  userId: z.string().trim().regex(/^[a-zA-Z0-9]{32}$/, "Invalid ID format"),
  isActive: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable()
});

export const DbAddressSeedSchema = DbAddressSchema.omit({
  id: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true
});

// #endregion
/*TODO PR3 Decide if you still want this as a type of just extract the .id from the returned
object. ie) const imageId = seededImages.id (Would be more complex than this since you're
dealing with an array of ids, and it may be more work to refactor this than to keep as is,
so it may not really be worth it to change). */
export const DbIntIdSeedSchema = z.object({
  id: z.number()
});
/*TODO PR2 Check where this is used and change "id" to "addressId", unless it makes more sense to keep it "id" for some
reason. */
export const DbAddressAndUserIdSeedSchema = z.object({
  id: z.uuid(),
  userId: z.string()
});

// #endregion

// #region Inferred db types

export type DbImageSchemaType = z.infer<typeof DbImageSchema>;
export type DbImageSeedSchemaType = z.infer<typeof DbImageSeedSchema>;

export type DbMenuCategorySchemaType = z.infer<typeof DbMenuCategorySchema>;
export type DbMenuCategorySeedSchemaType = z.infer<typeof DbMenuCategorySeedSchema>;

export type DbProductSchemaType = z.infer<typeof DbProductSchema>;
export type DbProductSeedSchemaType = z.infer<typeof DbProductSeedSchema>;

export type DbIngredientSchemaType = z.infer<typeof DbIngredientSchema>;
export type DbIngredientSeedSchemaType = z.infer<typeof DbIngredientSeedSchema>;

export type DbProductIngredientSchemaType = z.infer<typeof DbProductIngredientSchema>;
export type DbProductIngredientSeedSchemaType = z.infer<typeof DbProductIngredientSeedSchema>;

export type DbUserSchemaType = z.infer<typeof DbUserSchema>;

export type DbOrderSchemaType = z.infer<typeof DbOrderSchema>;
export type DbOrderSeedSchemaType = z.infer<typeof DbOrderSeedSchema>;

export type DbOrderItemSchemaType = z.infer<typeof DbOrderItemSchema>;
export type DbOrderItemSeedSchemaType = z.infer<typeof DbOrderItemSeedSchema>;

export type DbOrderItemModifierSchemaType = z.infer<typeof DbOrderItemModifierSchema>;

export type DbCartSchemaType = z.infer<typeof DbCartSchema>;

export type DbCartItemSchemaType = z.infer<typeof DbCartItemSchema>;

export type DbCartItemModifierSchemaType = z.infer<typeof DbCartItemModifierSchema>;

export type DbAddressSchemaType = z.infer<typeof DbAddressSchema>;
export type DbAddressSeedSchemaType = z.infer<typeof DbAddressSeedSchema>;

export type DbIntIdSeedSchemaType = z.infer<typeof DbIntIdSeedSchema>;

export type DbAddressAndUserIdSeedSchemaType = z.infer<typeof DbAddressAndUserIdSeedSchema>;

// #endregion

/*NOTE Learn more about how this works - It looks at db.transaction, finds its first argument (the callback function)
and then find the first argument of THAT function (the tx object itself). This allows me to dynamically type
the tx object to send to all the seed functions so they all work in the same transaction. */
export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

// #region zod server schemas

/*TODO PR1 Go through and change all userId and sessionId properties to these schemas where appropriate during refactor. */
// const betterAuthIdRegex = /^[a-zA-Z0-9]{32}$/;

// export const UserIdSchema = z.string().trim().regex(betterAuthIdRegex, "Invalid ID format").brand<"UserId">();
// export const SessionIdSchema = z.string().trim().regex(betterAuthIdRegex, "Invalid ID format").brand<"SessionId">();

// export type UserId = z.infer<typeof UserIdSchema>;
// export type SessionId = z.infer<typeof SessionIdSchema>;

// export const UserIdAndSessionIdSchema = z.object({
//   userId: UserIdSchema,
//   sessionId: SessionIdSchema,
// });

export const UserIdAndSessionIdSchema = z.object({
  userId: z.string().trim().regex(/^[a-zA-Z0-9]{32}$/, "Invalid ID format"),
  sessionId: z.string().trim().regex(/^[a-zA-Z0-9]{32}$/, "Invalid ID format"),
});

// #endregion

// #region inferred server types

export type UserIdAndSessionId = z.infer<typeof UserIdAndSessionIdSchema>;

// #endregion

// #region zod local schemas

/*TODO PR2 Refactor AddressInsert/Local with a Base schema. */

export const AddressInsertSchema = DbAddressSchema.omit({
  id:true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true
})

export const AddressLocalSchema = DbAddressSchema.omit({
  userId: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true
});

export const IngredientSchema = DbIngredientSchema.omit({
  isActive: true,
  creatorId: true,
  updaterId: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true
})

export const ProductIngredientSchema = DbProductIngredientSeedSchema.omit({
  creatorId: true
});

/* TODO PR2 Look at removing the newly added "creatorId/updaterId" for these. Those won't be needed when queried from the db. */
export const MenuCategoryAndImagePropSchema = z.object({
  image: DbImageSchema,
  menu_category: DbMenuCategorySchema
});

export const ProductAndImageQueryPropSchema = z.object({
  product: DbProductSchema,
  image: DbImageSchema
});

export const DensityEnum = z.enum(["remove", "light", "normal", "extra"]);

export const DensityDisplayEnum = z.enum(["r", "l", "n", "e"]);

export const IngredientIdAndDensitySchema = z.object({
  id: z.number(),
  density: DensityEnum
});

export const BaseProduct = z.object({
  productId: z.number(),
  toppings: z.record(z.string(), DensityEnum)
});

export const CustomPizzaSchema = BaseProduct.extend({
  category: z.literal("custom_pizza"),
  // size field?
  crust: z.number(),
  crustSeasoning: z.number(),
  mozzarella: IngredientIdAndDensitySchema,
  sauce: IngredientIdAndDensitySchema
})

export const SpecialtyPizzaSchema = BaseProduct.extend({
  category: z.literal("specialty"),
  // size field?
  crust: z.number(),
  crustSeasoning: z.number(),
  mozzarella: IngredientIdAndDensitySchema,
  sauce: IngredientIdAndDensitySchema
});

export const BreadSchema = BaseProduct.extend({
  category: z.literal("bread")
});

export const ChickenSchema = BaseProduct.extend({
  category: z.literal("chicken")
});

export const PastaSchema = BaseProduct.extend({
  category: z.literal("pasta")
});

export const SandwichSchema = BaseProduct.extend({
  category: z.literal("sandwich"),
  sauce: IngredientIdAndDensitySchema
});

export const SaladSchema = BaseProduct.extend({
  category: z.literal("salad")
});

export const DessertSchema = BaseProduct.extend({
  category: z.literal("dessert")
});

export const DrinksSchema = BaseProduct.extend({
  category: z.literal("drinks")
});


export const CustomizedProductStateSchema = z.discriminatedUnion("category", [
  CustomPizzaSchema,
  SpecialtyPizzaSchema,
  BreadSchema,
  ChickenSchema,
  PastaSchema,
  SandwichSchema,
  SaladSchema,
  DessertSchema,
  DrinksSchema
]);


// #endregion

export const ShoppingCartItemSchema = z.object({
    cartItemId: z.number(),
    qty: z.number(),
    unitPrice: z.number(),
    translatedSignature: z.string(),
    productName: z.string(),
    // ingredientsMap: z.map(z.number(), z.string()),
    imgSrc: z.string(),
    imgAlt: z.string(),
    imgWidth: z.number(),
    imgHeight: z.number(),
    // modifierType: z.string(),
    // modifierPrice: z.number()
  });

export type ShoppingCartItem = z.infer<typeof ShoppingCartItemSchema>;

// #region Inferred local types

// export type ProductSchemaType = z.infer<typeof ProductSchema>;

/* NOTE Would this be confusing since I already have a DbProductSchemaType that is the same thing?
I thought about this so the readability on the front end would be better but could this pattern of doing things
be confusing at larger scales?*/
export type Product = z.infer<typeof DbProductSchema>;

export type AddressLocal = z.infer<typeof AddressLocalSchema>;

export type Ingredient = z.infer<typeof IngredientSchema>;

export type ProductIngredient = z.infer<typeof ProductIngredientSchema>;

export type MenuCategoryAndImagePropSchemaType = z.infer<typeof MenuCategoryAndImagePropSchema>;

export type ProductAndImageQueryPropSchemaType = z.infer<typeof ProductAndImageQueryPropSchema>;
// NOTE Still need this Density type?
export type Density = z.infer<typeof DensityEnum>;

export type DensityDisplay = z.infer<typeof DensityDisplayEnum>;

export type CustomizedProductStateType = z.infer<typeof CustomizedProductStateSchema>;

export type ProductCategoryEnumType = z.infer<typeof ProductCategoryEnum>;

export type IngredientCategoryEnumType = z.infer<typeof IngredientCategoryEnum>;

export type IngredientIdAndDensity = z.infer<typeof IngredientIdAndDensitySchema>;

// #endregion



export type ImageType = {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export type LinkInfo = {
  name: string;
  href: string;
}

export type ProductInfo = {
  id: number;
  name: string;
  description: string;
}


export type FormState = {
  error?: string | null,
  success?: boolean
}

// export const CheckoutFormDataSchema = z.object({
  
// })


// export type TableSchemaTypeUnion = DbProductSchemaType |
//   DbMenuCategorySchemaType |
//   DbImageSchemaType |
//   DbIngredientSchemaType |
//   DbUserSchemaType |
//   DbOrderSchemaType |
//   DbOrderItemSchemaType |
//   DbAddressSchemaType;

// export type SeedSchemaTypeUnion = DbProductSeedSchemaType |
//   DbMenuCategorySeedSchemaType |
//   DbImageSeedSchemaType |
//   DbIngredientSeedSchemaType |
//   // DbUserSchemaType | DbUserSchemaType has an id and can't be used here yet.
//   DbOrderSeedSchemaType |
//   DbOrderItemSeedSchemaType |
//   DbAddressSeedSchemaType;

// export type Product = z.infer<typeof DbProductSchema>;