import { INGREDIENT_FORM, type IngredientForm, type RecipeObject } from './types.ts';
import type { LiquidLayer } from './kitchenItems.ts';

/** Data for one ingredient drawn inside a tool container. */
export type ItemIcon = {
  form?: IngredientForm;
  emoji?: string;
  color: string;
};

/** Add one ingredient's visual data to its containing tool. */
export function addIngredientToContainerDraw(
  object: RecipeObject,
  containerLabel: string,
  layers: LiquidLayer[],
  items: ItemIcon[],
): void {
  if (object.form === INGREDIENT_FORM.liquid) {
    if (object.color) layers.push({ color: object.color, opacity: object.opacity });
    else console.warn(`Liquid "${object.label}" has no color, so it is not drawn in ${containerLabel}.`);
    return;
  }

  const color = object.color;
  if (!color) {
    console.warn(`"${object.label}" has no color, so it is not drawn in ${containerLabel}.`);
    return;
  }

  if (object.form === INGREDIENT_FORM.powder || object.emoji) {
    items.push({ form: object.form, emoji: object.emoji, color });
  }
}
