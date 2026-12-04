"use client";

import { addToCartAction } from "@/app/actions/cart";
import { CustomizedProductStateType, Density, DensityEnum, Ingredient, IngredientCategoryEnumType, IngredientIdAndDensity, ProductCategoryEnumType, ProductIngredient } from "@/app/lib/definitions";
import { ChangeEvent, useRef, useState } from "react";
/*What each product type would need in a customizer:

BUILD YOUR OWN PIZZA:
-Qty,
-Crust,
-Size,
-Sauce,
-Crust Seasoning(?),
-Cheese (mozzarella y/n),
-Meats,
-Veggies & More (more = hot buffalo sauce, garlic, etc.),
-Add-On Cheeses (cheddar, feta, etc.),
-Special Instructions (choices from a preset list or single textarea?),
-Item Summary (at very bottom that shows the qty, item, and any alterations, ie. "(1) Pizza" is the qty/item, and below that "Pepperoni, Black Olives". If "Dipping Cup" is selected that will be a separate item entry below "Pizza" item) (Only include "Icing Dipping Cup" option on sweet items?),
-STRETCH - Dipping Cups (make extra menu category for extras like sauce cups, side of jalapenos, etc.)?,

SPECIALTY PIZZAS:
-Qty,
-Crust,
-Size,
-Crust Seasoning(?),
-Sauce,
-Cheese (mozzarella y/n),
-Included (list of all toppings included for that specialty pizza),
-Add More Toppings (menu that populates a list of all toppings to choose from - includes the topping choices from "Included" so they can be adjusted there, as well),
-Special Instructions (choices from a preset list or single textarea?),
-Item Summary (at very bottom that shows the qty, item, and any alterations, ie. "(1) Supreme" is the qty/item, and below that "Bacon, No Pepperoni" if Bacon was added and Pepperoni was removed. If "Dipping Cup" is selected that will be a separate item entry below "Supreme" item) (Only include "Icing Dipping Cup" option on sweet items?),
-STRETCH - Dipping Cups (make extra menu category for extras like sauce cups, side of jalapenos, etc.)?

BREAD:
-Qty,
-Size (how many pieces),
-Other Flavors (other flavors of specific type of bread - ie. choosing Parmesan Bread Bites shows the Cinnamon and Garlic Bread Bites here?),
-Toppings (***IF YOU DECIDE TO INCLUDE*** breads that have stuffed toppings like "Pepperoni Stuffed Cheesy Bread") - DOES NOT INCLUDE ADDING ADDITIONAL TOPPINGS - ONLY REMOVING/CUSTOMIZING (light, normal),
-Item Summary (at bottom that shows the qty, item, and any alterations, ie. "(1) Pepperoni Stuffed Cheesy Bread" is the qty/item, and below that "Light Pepperoni" if Pepperoni topping is altered. If "Dipping Cup" is selected that will be a separate item entry below "Bread Bites" item (items like "Cinnamon Bread Bites" come with icing dipping cup, so that will need to be added at the bottom automatically and removed if they remove it)) (Only include "Icing Dipping Cup" option on sweet items?),
-STRETCH - Dipping Cups (make extra menu category for extras like sauce cups, side of jalapenos, etc.)?

CHICKEN:
-Qty,
-Size (how many pieces),
-Toppings (***IF YOU DECIDE TO INCLUDE*** chicken that have toppings like "Spicy Jalapeno - Pineapple") - DOES NOT INCLUDE ADDING ADDITIONAL TOPPINGS - ONLY REMOVING/CUSTOMIZING (light, normal),
-Item Summary (at very bottom that shows the qty, item, and any alterations, ie. "(1) Honey BBQ Wings" is the qty/item, and below that "Light Jalapeno" if Jalapeno density was altered. If "Dipping Cup" is selected that will be a separate item entry below "Honey BBQ Wings" item) (Only include "Icing Dipping Cup" option on sweet items?),
-STRETCH - Dipping Cups (make extra menu category for extras like sauce cups, side of jalapenos, etc.)?

DESSERT:
-Qty,
-Size (how many pieces. Make static but shown so people know how many pieces are included in 1xQty?),
-Icing Dipping Cup (For items that it makes sense for. Brownies probably won't have this available, but lava cake and cinnamon bread bites will?),
-Item Summary (at very bottom that shows the qty, item, and any additions, ie. "(1) Cinnamon Bread Bites" is the qty/item, If "Icing Dipping Cup" is selected that will be a separate item entry below "Cinnamon Bread Bites" item) probably won't be any item alteration options?,
***NOTE*** Cinnamon Bread Bites will be in BOTH Bread and Dessert categories.

PASTAS
-Qty,
-Sauces (Maybe for items that make sense? Dominos Chicken Alfredo shows a radial button that is already clicked for the sauce, but not their other mac n cheese pastas. Is this to specifically indicate that it has an alfredo sauce for some reason?),
-Toppings (For items that make sense, like Chicken Alfredo, you could remove/alter the density of the chicken),
-Item Summary (at very bottom that shows the qty, item, and any alterations, ie. "(1) Chicken Alfredo" is the qty/item, and below that "Light Chicken" if Chicken density was altered.

SANDWICH:
-Qty,
-Sauce (for sandwiches that have sauces, like "Ranch" for Chicken Bacon Ranch, "Ranch" and "Hot Buffalo Sauce" for Buffalo Chicken, or "marinara" for Chicken Parm),
-Toppings (only includes a list of toppings that come on that specific sandwich to be removed or altered, complete list of toppings, or develop a list of "sandwich toppings"?),
-Item Summary (at very bottom that shows the qty, item, and any alterations, ie. "(1) Chicken Parm" is the qty/item, and below that "Light Marinara, Light Chicken" if Marinara and Chicken density was altered.

SALAD:
-Qty,
-Sides/Dressing,
-Item Summary (at very bottom that shows the qty, item, and any sides/dressings, ie. "(1) Classic Garden" is the qty/item. Sides/Dressings will be listed below item.

DRINKS:
-Qty,
-Size (20oz, 2-liter) (Not all have both choices? Like a bottle of water generally doesn't come in a 2-liter like this? Dominos also has some of their pop as only 20oz, such as coke zero?),
-Item Summary (at very bottom that shows the qty and item, ie. "(1) Pepsi" is the qty/item.

ALL:
-Qty

*/

// NOTE Individual components below in this file. Didn't want to scroll to the bottom to look at the main component.
export function Customizer({ ingredients, initialState }: { ingredients: Ingredient[], initialState: CustomizedProductStateType }) {
  const [selectedIngredients, setSelectedIngredients] = useState<CustomizedProductStateType>(initialState);
  const [qty, setQty] = useState<number>(1);

  /*NOTE baseProductState is used to compare the customized state (selectedIngredients) to when determining if entries in the
  `cart_item_modifier` table (modifications to the base product, ie add/remove toppings, change density, etc) needs to
  be made. structuredClone() creates a clone of what is passed to it with a completely new memory address so you can
  compare it with React state (selectedIngredients), and useRef takes it outside of the re-rendering cycle so it
  won't be reinitialized with every re-render of the component.*/
  const baseProductState = useRef(structuredClone(initialState));

  // console.log("selectedIngredients is", selectedIngredients);
  // console.log("baseProductState.current is", baseProductState.current);
  // console.log("qty is", qty);

  function handleDensityValidation(density: string) {
    const validatedDensity = DensityEnum.safeParse(density);

    if (validatedDensity.success) {
      return {
        density: validatedDensity.data
      };
    } else {
      // TODO PR1 Decide how you want to handle zod schema parsing errors.
      throw new Error("ERROR N00B!!!");
    }
  }

  /*TODO PR2 I want to limit orders to certain amounts to try and simulate real business conditions where if you have a
  large order that you need to contact the store directly to arrange it (not sure how common that is but it feels
  like it is something that would be a reasonable business policy). Will need to figure out how to do it beyond
  10 of an individual item, but don't want to have people have to "contact to store" if they are ordering 12 ranch
  dippings cups or something small like that. Will think on it. */
  function handleQtyIncrease() {
    if (qty >= 10) return

    const newQty = qty + 1;

    setQty(newQty);
  }

  function handleQtyDecrease() {
    if (qty <= 1) return

    const newQty = qty - 1;

    setQty(newQty);
  }

  function handleCrustSelection(id: number) {
    setSelectedIngredients((prevState) => {
      return {
        ...prevState,
        crust: id
      };
    });
  }

  function handleCrustSeasoningSelection(id: number) {
    setSelectedIngredients((prevState) => {
      return {
        ...prevState,
        crustSeasoning: id
      };
    });
  }

  function handleMozzarellaSelection(id: number, densityString: string) {
    /*TODO PR3 Figure some way to validate that the id of the mozzarella is a valid id of the mozzarella category. */
    const { density } = handleDensityValidation(densityString);

    setSelectedIngredients((prevState) => {
      return {
        ...prevState,
        mozzarella: {
          id,
          density
        }
      };
    });
  }

  function handleSauceSelection(id: number, densityString: string) {
    const { density } = handleDensityValidation(densityString);

    setSelectedIngredients((prevState) => {
      return {
        ...prevState,
        sauce: {
          id,
          density
        }
      };
    });
  }

  function handleToppingsSelection(id: string, densityString: string) {
    if (Object.hasOwn(selectedIngredients.toppings, id)) {
      setSelectedIngredients((prevState) => {
        const nextState = { ...prevState };

        delete nextState.toppings[id]
        return nextState;
      })
    } else {
      handleToppingsDensitySelection(id, densityString);
    }
  }
  /*TODO PR3 Think about whether or not to try and make this work for mozzarella/sauce selections as well. Currently
  their densities are handled inside their own handle functions because their shape is different, but it might be
  feasible to get this to work for all, but that will be a much later ticket to tackle. */
  function handleToppingsDensitySelection(id: string, densityString: string) {
    const { density } = handleDensityValidation(densityString);

    setSelectedIngredients((prevState) => {
      return {
        ...prevState,
        toppings: {
          ...prevState.toppings,
          [id]: density
        }
      };
    });
  }

  type CustomerValue = number | Density | IngredientIdAndDensity | ProductCategoryEnumType | IngredientCategoryEnumType | Record<string, Density>;

  function handleAddToCart() {
    const finalChanges = diffCheck(selectedIngredients as Record<string, CustomerValue>, baseProductState.current as Record<string, CustomerValue>);

    console.log("finalChanges ends up as", finalChanges);

    if (Object.keys(finalChanges).length > 0) {
      const transformedData = dataTransformation(finalChanges);
      console.log("transformedData is", transformedData);
      addToCartAction(baseProductState.current.productId, qty, transformedData)
    } else {
      addToCartAction(baseProductState.current.productId, qty);
    }
  }

  function diffCheck(activeStateObj: Record<string, CustomerValue>, baseStateObj: Record<string, CustomerValue>) {
    const customChanges: Record<string, CustomerValue> = {};
    const allKeys = new Set([...Object.keys(activeStateObj), ...Object.keys(baseStateObj)]);
    // console.log("allKeys is", allKeys);
    // debugger
    for (const key of allKeys) {
      const activeStateValue = activeStateObj[key];
      const baseStateValue = baseStateObj[key];

      if (activeStateValue === undefined) {
        customChanges[key] = "remove";
      }
      else if (baseStateValue === undefined) {
        customChanges[key] = activeStateValue;
      }
      else if (typeof baseStateValue === 'object' && baseStateValue !== null && !Array.isArray(baseStateValue)) {
        // console.log(`typeof baseStateValue is ${typeof baseStateValue}`, baseStateValue);
        const nestedChanges = diffCheck(activeStateValue as Record<string, CustomerValue>, baseStateValue as Record<string, CustomerValue>) as CustomerValue;

        if (Object.keys(nestedChanges).length > 0) {
          /*This `key === 'mozzarella' || key === 'sauce'` check is to safely assign both the id and density for
          mozzarella and sauce if only the id or the sauce is changed. With just the logic in the else statement only
          the value you changed would be added to `finalChanges` (so if you only changed the density to extra
          finalChanges would end up `sauce: { density: "extra" }` without the sauce id, and vice versa). I don't like
          the hardcoded key check, but it works for now. I will investigate type guarding helper functions utilizing
          the `in` operator later for scalability. 
          
          else logic still works for toppings.*/
          if (key === 'mozzarella' || key === 'sauce') {
            customChanges[key] = activeStateValue;
          } else {
            customChanges[key] = nestedChanges as CustomerValue;
          }
        }
      } else if (typeof baseStateValue === 'string' || typeof baseStateValue === 'number') {
        // console.log(`typeof baseStateValue is ${typeof baseStateValue}`, baseStateValue);

        if (activeStateValue !== baseStateValue) {
          customChanges[key] = activeStateValue;
        }
      }
    }

    return customChanges;
  }

  /*NOTE dataTransformation() is specifically for flattening out the customized ingredient data in the
  "selectedIngredients" React state into an array of objects to be inserted into the "cart_item_modifier" table. If no
  customizations were made then it is not invoked. */

  /*TODO PR3 Shouldn't need the length check in here since it is checked before the function is ran, but will leave in
  for now just in case, and will deal with it later. */
  function dataTransformation(data: Record<string, CustomerValue>) {
    if (Object.keys(data).length > 0) {
      const modifierRows: IngredientIdAndDensity[] = [];

      for (const [key, changeValue] of Object.entries(data)) {
        if (key === "toppings") {
          for (const [ingredientIdStr, densityValue] of Object.entries(changeValue)) {
            modifierRows.push({
              id: Number(ingredientIdStr),
              density: densityValue
            });
          }
        }
        else if (key === "mozzarella" || key === "sauce") {
          const ingredientIdAndDensityObj = changeValue as IngredientIdAndDensity;
          modifierRows.push({
            id: ingredientIdAndDensityObj.id,
            density: ingredientIdAndDensityObj.density
          });
        }
        else {
          modifierRows.push({
            id: Number(changeValue),
            density: "normal"
          });
        }
      }
      return modifierRows;
    }
    return [];
  }

  return (
    <section>
      <QtySelect qty={qty} onQtyIncrease={handleQtyIncrease} onQtyDecrease={handleQtyDecrease} />
      {["custom_pizza", "specialty"].includes(selectedIngredients.category) && (
        <div>
          <br />
          <h2>Crusts</h2>
          <p>-----</p>
          <CrustList ingredients={ingredients} selectedIngredients={selectedIngredients} onCrustSelection={handleCrustSelection} />
          <p>-----</p>
          <br />
          <h2>Crust Seasoning</h2>
          <p>-----</p>
          <CrustSeasoningList ingredients={ingredients} selectedIngredients={selectedIngredients} onCrustSeasoningSelection={handleCrustSeasoningSelection} />
          <p>-----</p>
          <br />
          <h2>Cheese</h2>
          <p>-----</p>
          <MozzarellaList ingredients={ingredients} selectedIngredients={selectedIngredients} onMozzarellaSelection={handleMozzarellaSelection} />
          <p>-----</p>
          <br />
        </div>
      )}
      {["custom_pizza", "specialty", "sandwich"].includes(selectedIngredients.category) && (
        <div>
          <br />
          <h2>Sauce</h2>
          <p>-----</p>
          <SauceList ingredients={ingredients} selectedIngredients={selectedIngredients} onSauceSelection={handleSauceSelection} />
          <p>-----</p>
          <br />
          <h2>Meat</h2>
          <p>-----</p>
          <MeatList ingredients={ingredients} selectedIngredients={selectedIngredients} onToppingsSelection={handleToppingsSelection} onToppingsDensitySelection={handleToppingsDensitySelection} />
          <p>-----</p>
          <br />
          <h2>Veggies & More</h2>
          <p>-----</p>
          <VeggiesNMoreList ingredients={ingredients} selectedIngredients={selectedIngredients} onToppingsSelection={handleToppingsSelection} onToppingsDensitySelection={handleToppingsDensitySelection} />
          <p>-----</p>
          <br />
          <h2>Add-on Cheeses</h2>
          <p>-----</p>
          <AddonCheeseList ingredients={ingredients} selectedIngredients={selectedIngredients} onToppingsSelection={handleToppingsSelection} onToppingsDensitySelection={handleToppingsDensitySelection} />
          <p>-----</p>
          <br />

          <button onClick={handleAddToCart}>ADD</button>
        </div>
      )}
    </section>
  )
}

function QtySelect({ qty, onQtyIncrease, onQtyDecrease }: { qty: number, onQtyIncrease: () => void, onQtyDecrease: () => void }) {
  return (
    <div>
      <label htmlFor="qty-input">Qty:</label>
      {/* <input type="number" id="qty-input" value={selectedIngredients.qty} onChange={onQtySelect} /> */}
      <button className="border p-2 m-2" onClick={onQtyDecrease}>-</button>
      <span>{qty}</span>
      <button className="border p-2 m-2" onClick={onQtyIncrease}>+</button>
    </div>
  )
}

function CrustList({ ingredients, selectedIngredients, onCrustSelection }: { ingredients: Ingredient[], selectedIngredients: CustomizedProductStateType, onCrustSelection: (crustId: number) => void }) {
  return (
    <ol>
      {ingredients.map((crust) => {
        if (crust.category === "crust" && (selectedIngredients.category === "custom_pizza" || selectedIngredients.category === "specialty")) {
          const radioId = `${crust.name}-id`;
          return (
            <li key={crust.name}>
              <br />
              <fieldset className="border">
                <input
                  type="radio"
                  id={crust.name + "-id"}
                  name="crust-selection-radio-group"
                  checked={selectedIngredients["crust"] === crust.id}
                  /*TODO PR3 Tease out how to test this as a malicious user in the dev tools console (if they wanted to
                  change the crust id in the state manually, not going through the ui). */
                  onChange={(e) => { onCrustSelection(crust.id) }}
                ></input>
                <label htmlFor={crust.name + " id"}>{crust.name}</label>
              </fieldset>
              <br />
            </li>
          )
        }
      })}
    </ol>
  )
}

function CrustSeasoningList({ ingredients, selectedIngredients, onCrustSeasoningSelection }: { ingredients: Ingredient[], selectedIngredients: CustomizedProductStateType, onCrustSeasoningSelection: (crustSeasoningId: number) => void }) {
  return (
    <ol>
      {ingredients.map((crustSeasoning) => {
        if (crustSeasoning.category == "crust_seasoning" && (selectedIngredients.category === "custom_pizza" || selectedIngredients.category === "specialty")) {
          return (
            <li key={crustSeasoning.name}>
              <br />
              <fieldset className="border">
                <input
                  type="radio"
                  id={crustSeasoning.name + " id"}
                  name="crustSeasoning-selection-radio-group"
                  checked={selectedIngredients["crustSeasoning"] === crustSeasoning.id}
                  onChange={(e) => { onCrustSeasoningSelection(crustSeasoning.id) }}
                ></input>
                <label htmlFor={crustSeasoning.name + " id"}>{crustSeasoning.name}</label>
              </fieldset>
              <br />
            </li>
          );
        }
      })}
    </ol>
  )
}

function MozzarellaList({ ingredients, selectedIngredients, onMozzarellaSelection }: { ingredients: Ingredient[], selectedIngredients: CustomizedProductStateType, onMozzarellaSelection: (id: number, densityString: string) => void }) {
  return (
    <ol>
      {ingredients.map((mozzarella) => {
        const productRadioId = `${mozzarella.name}-selection-id`;

        if (mozzarella.category == "mozzarella" && (selectedIngredients.category === "custom_pizza" || selectedIngredients.category === "specialty")) {
          return (
            <li key={mozzarella.name}>
              <br />

              <input
                type="radio"
                id={productRadioId}
                name="mozzarella-selection-radio-group"
                checked={selectedIngredients.mozzarella.id === mozzarella.id}
                value="normal"
                onChange={(e) => onMozzarellaSelection(mozzarella.id, e.target.value)}
              ></input>
              <label htmlFor={mozzarella.name + " id"}>{mozzarella.name}</label>
              <br />

              {(selectedIngredients.mozzarella.id === mozzarella.id && mozzarella.name !== "No Mozzarella Cheese") && (
                <fieldset className="border">
                  <input
                    type="radio"
                    id={`${mozzarella.name}-light`}
                    name="mozzarella-density-radio-group"
                    checked={selectedIngredients.mozzarella.id === mozzarella.id && selectedIngredients.mozzarella.density === "light"}
                    value="light"
                    onChange={(e) => { onMozzarellaSelection(mozzarella.id, e.target.value) }} />
                  <label htmlFor={mozzarella.name + "-light"}>Light </label>
                  <input
                    type="radio"
                    id={`${mozzarella.name}-normal`}
                    name="mozzarella-density-radio-group"
                    checked={selectedIngredients.mozzarella.id === mozzarella.id && selectedIngredients.mozzarella.density === "normal"}
                    value="normal"
                    onChange={(e) => { onMozzarellaSelection(mozzarella.id, e.target.value) }}
                  />
                  <label htmlFor={mozzarella.name + "-normal"}>Normal </label>
                  <input
                    type="radio"
                    id={`${mozzarella.name}-extra`}
                    name="mozzarella-density-radio-group"
                    checked={selectedIngredients.mozzarella.id === mozzarella.id && selectedIngredients.mozzarella.density === "extra"}
                    value="extra"
                    onChange={(e) => { onMozzarellaSelection(mozzarella.id, e.target.value) }}
                  />
                  <label htmlFor={mozzarella.name + "-extra"}>Extra </label>
                </fieldset>
              )}
            </li>
          )
        }
      })}
    </ol>
  )
}

function SauceList({ ingredients, selectedIngredients, onSauceSelection }: { ingredients: Ingredient[], selectedIngredients: CustomizedProductStateType, onSauceSelection: (id: number, densityString: string) => void }) {
  return (
    <ol>
      {ingredients.map((sauce) => {
        if (sauce.category == "sauce" && (selectedIngredients.category === "custom_pizza" || selectedIngredients.category === "specialty" || selectedIngredients.category === "sandwich")) {
          return (
            <li key={sauce.name}>
              <br />

              <input
                type="radio"
                id={sauce.name + " id"}
                name="sauce-selection-radio-group"
                checked={selectedIngredients.sauce.id === sauce.id}
                value="normal"
                onChange={(e) => { onSauceSelection(sauce.id, e.target.value) }}
              ></input>
              <label htmlFor={sauce.name + " id"}>{sauce.name}</label>
              <br />

              {(selectedIngredients.sauce.id === sauce.id && sauce.name !== "No Sauce") && (
                <fieldset className="border">
                  <input
                    type="radio"
                    id={sauce.name + "-light"}
                    name={`sauce-density-radio-group`}
                    checked={selectedIngredients.sauce.id === sauce.id && selectedIngredients.sauce.density === "light"}
                    onChange={(e) => { onSauceSelection(sauce.id, e.target.value) }}
                    value="light"
                  />
                  <label htmlFor={sauce.name + "-light"}>Light </label>
                  <input
                    type="radio"
                    id={sauce.name + "-normal"}
                    name={`sauce-density-radio-group`}
                    checked={selectedIngredients.sauce.id === sauce.id && selectedIngredients.sauce.density === "normal"}
                    onChange={(e) => { onSauceSelection(sauce.id, e.target.value) }}
                    value="normal"
                  />
                  <label htmlFor={sauce.name + "-normal"}>Normal </label>
                  <input
                    type="radio"
                    id={sauce.name + "-extra"}
                    name={`sauce-density-radio-group`}
                    checked={selectedIngredients.sauce.id === sauce.id && selectedIngredients.sauce.density === "extra"}
                    onChange={(e) => { onSauceSelection(sauce.id, e.target.value) }}
                    value="extra"
                  />
                  <label htmlFor={sauce.name + "-extra"}>Extra </label>
                </fieldset>
              )}
            </li>
          )
        }
      })}
    </ol>
  )
}

function MeatList({ ingredients, selectedIngredients, onToppingsSelection, onToppingsDensitySelection }: { ingredients: Ingredient[], selectedIngredients: CustomizedProductStateType, onToppingsSelection: (id: string, densityString: string) => void, onToppingsDensitySelection: (id: string, densityString: string) => void }) {
  return (
    <ol>
      {ingredients.map((meat) => {
        if (meat.category === "meat") {
          const meatKey = meat.id.toString()

          return (
            <li key={meat.name}>
              <br />

              <input
                type="checkbox"
                id={meat.name + " id"}
                name="toppings[]"
                checked={Object.hasOwn(selectedIngredients.toppings, meatKey)}
                value="normal"
                onChange={(e) => { onToppingsSelection(meatKey, e.target.value) }}
              ></input>
              <label htmlFor={meat.name + " id"}>{meat.name}</label>
              <br />

              {Object.hasOwn(selectedIngredients.toppings, meatKey) && (
                <fieldset className="border">
                  <input
                    type="radio"
                    id={meat.name + "-light"}
                    name={`meat-${meat.id}-density-radio-group`}
                    checked={selectedIngredients.toppings[meatKey] === "light"}
                    value="light"
                    onChange={(e) => { onToppingsDensitySelection(meatKey, e.target.value) }}
                  />
                  <label htmlFor={meat.name + "-light"}>Light </label>

                  <input
                    type="radio"
                    id={meat.name + "-normal"}
                    name={`meat-${meat.id}-density-radio-group`}
                    checked={selectedIngredients.toppings[meatKey] === "normal"}
                    value="normal"
                    onChange={(e) => { onToppingsDensitySelection(meatKey, e.target.value) }}
                  />
                  <label htmlFor={meat.name + "-normal"}>Normal </label>

                  <input
                    type="radio"
                    id={meat.name + "-extra"}
                    name={`meat-${meat.id}-density-radio-group`}
                    checked={selectedIngredients.toppings[meatKey] === "extra"}
                    value="extra"
                    onChange={(e) => { onToppingsDensitySelection(meatKey, e.target.value) }}
                  />
                  <label htmlFor={meat.name + "-extra"}>Extra </label>
                </fieldset>
              )}
            </li>
          )
        }
      })}
    </ol>
  )
}

function VeggiesNMoreList({ ingredients, selectedIngredients, onToppingsSelection, onToppingsDensitySelection }: { ingredients: Ingredient[], selectedIngredients: CustomizedProductStateType, onToppingsSelection: (id: string, densityString: string) => void, onToppingsDensitySelection: (id: string, densityString: string) => void }) {
  return (
    <ol>
      {ingredients.map((veg) => {
        if (veg.category == "veggies_n_more") {
          const vegKey = veg.id.toString();

          return (
            <li key={veg.name}>
              <br />

              <input
                type="checkbox"
                id={veg.name + "-id"}
                name="toppings[]"
                checked={Object.hasOwn(selectedIngredients.toppings, vegKey)}
                value="normal"
                onChange={(e) => { onToppingsSelection(vegKey, e.target.value) }}
              ></input>
              <label htmlFor={veg.name + "-id"}>{veg.name}</label>
              <br />

              {Object.hasOwn(selectedIngredients.toppings, vegKey) && (

                <fieldset className="border">
                  <input
                    type="radio"
                    id={veg.name + "-light"}
                    name={`veg-${veg.id}-density-radio-group`}
                    checked={selectedIngredients.toppings[vegKey] === "light"}
                    value="light"
                    onChange={(e) => { onToppingsDensitySelection(vegKey, e.target.value) }}
                  />
                  <label htmlFor={veg.name + "-light"}>Light </label>

                  <input
                    type="radio"
                    id={veg.name + "-normal"}
                    name={`veg-${veg.id}-density-radio-group`}
                    checked={selectedIngredients.toppings[vegKey] === "normal"}
                    value="normal"
                    onChange={(e) => { onToppingsDensitySelection(vegKey, e.target.value) }}
                  />
                  <label htmlFor={veg.name + "-normal"}>Normal </label>

                  <input
                    type="radio"
                    id={veg.name + "-extra"}
                    name={`veg-${veg.id}-density-radio-group`}
                    checked={selectedIngredients.toppings[vegKey] === "extra"}
                    value="extra"
                    onChange={(e) => { onToppingsDensitySelection(vegKey, e.target.value) }}
                  />
                  <label htmlFor={veg.name + "-extra"}>Extra </label>
                </fieldset>
              )}
            </li>
          )
        }
      })}
    </ol>
  )
}

function AddonCheeseList({ ingredients, selectedIngredients, onToppingsSelection, onToppingsDensitySelection }: { ingredients: Ingredient[], selectedIngredients: CustomizedProductStateType, onToppingsSelection: (id: string, densityString: string) => void, onToppingsDensitySelection: (id: string, densityString: string) => void }) {
  return (
    <ol>
      {ingredients.map((cheese) => {
        if (cheese.category == "cheese") {
          const cheeseKey = cheese.id.toString();

          return (
            <li key={cheese.name}>
              <br />

              <input
                type="checkbox"
                id={cheese.name + "-id"}
                name="toppings[]"
                checked={Object.hasOwn(selectedIngredients.toppings, cheeseKey)}
                value="normal"
                onChange={(e) => { onToppingsSelection(cheeseKey, e.target.value) }}
              ></input>
              <label htmlFor={cheese.name + "-id"}>{cheese.name}</label>
              <br />

              {Object.hasOwn(selectedIngredients.toppings, cheeseKey) && (
                <fieldset className="border">
                  <input
                    type="radio"
                    id={cheese.name + "-light"}
                    name={`addonCheeses-${cheese.id}-density-radio-group`}
                    checked={selectedIngredients.toppings[cheeseKey] === "light"}
                    value="light"
                    onChange={(e) => { onToppingsDensitySelection(cheeseKey, e.target.value) }}
                  />
                  <label htmlFor={cheese.name + "-light"}>Light </label>

                  <input
                    type="radio"
                    id={cheese.name + "-normal"}
                    name={`addonCheeses-${cheese.id}-density-radio-group`}
                    checked={selectedIngredients.toppings[cheeseKey] === "normal"}
                    value="normal"
                    onChange={(e) => { onToppingsDensitySelection(cheeseKey, e.target.value) }}
                  />
                  <label htmlFor={cheese.name + "-normal"}>Normal </label>

                  <input
                    type="radio"
                    id={cheese.name + "-extra"}
                    name={`addonCheeses-${cheese.id}-density-radio-group`}
                    checked={selectedIngredients.toppings[cheeseKey] === "extra"}
                    value="extra"
                    onChange={(e) => { onToppingsDensitySelection(cheeseKey, e.target.value) }}
                  />
                  <label htmlFor={cheese.name + "-extra"}>Extra </label>
                </fieldset>
              )}
            </li>
          )
        }
      })}
    </ol>
  )
}