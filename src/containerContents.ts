import type { KitchenFill } from './shared/kitchenItems.ts';
import type { ItemIcon } from './shared/kitchenItemSvg.ts';
import { INGREDIENT_FORM, OBJECT_KIND, type RecipeObject } from './shared/types.ts';

/** Fill for a tool's artwork from the world it sits in. Ingredients are not filled, so they get `undefined`. */
export function containerFillOf(object: RecipeObject, world: readonly RecipeObject[]): KitchenFill | undefined {
  if (object.kind !== OBJECT_KIND.tool) return undefined;
  return containerContentsOf(object, world).fill;
}

export type ContainerContents = {
  /** What to draw on the container's art. */
  fill: KitchenFill;
  /** Names of everything inside, for the label under the container. */
  labels: string[];
};

/**
 * What is inside a container in the current world. Liquid ingredients (`form: liquid`) become color layers;
 * every other ingredient becomes an icon. Presentation only: reads the world and changes nothing.
 */
export function containerContentsOf(container: RecipeObject, world: readonly RecipeObject[]): ContainerContents {
  const inside = world.filter(object => object.kind === OBJECT_KIND.ingredient && object.location === container.id);
  if (inside.length === 0) return { fill: { filled: false }, labels: [] };

  const layers: string[] = [];
  const items: ItemIcon[] = [];
  for (const object of inside) {
    if (object.form === INGREDIENT_FORM.liquid) {
      if (object.color) layers.push(object.color);
      else console.warn(`Liquid "${object.label}" has no color, so it is not drawn in ${container.label}.`);
    } else if (object.svg) {
      items.push({ svg: object.svg });
    }
  }

  return {
    fill: { filled: true, layers, items },
    labels: inside.map(object => object.label),
  };
}
