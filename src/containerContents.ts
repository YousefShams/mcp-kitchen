import type { KitchenFill, LiquidLayer } from './shared/kitchenItems.ts';
import type { ItemIcon } from './shared/kitchenItemSvg.ts';
import { INGREDIENT_FORM, OBJECT_KIND, type RecipeObject } from './shared/types.ts';

/** Attaches container artwork and inside-ingredient labels to every tool in a world snapshot. */
export function withContainerPresentation(world: RecipeObject[]): RecipeObject[] {
  return world.map(object => {
    if (object.kind !== OBJECT_KIND.tool) return object;
    const { fill, labels } = containerContentsFromWorld(object, world);
    return { ...object, fill, insideLabels: labels };
  });
}

function containerContentsFromWorld(container: RecipeObject, world: readonly RecipeObject[]): ContainerContents {
  const inside = world.filter(object => object.kind === OBJECT_KIND.ingredient && object.location === container.id);
  if (inside.length === 0) return { fill: { filled: false }, labels: [] };

  const layers: LiquidLayer[] = [];
  const items: ItemIcon[] = [];
  
  for (const object of inside) {
    if (object.form === INGREDIENT_FORM.liquid) {
      if (object.color) layers.push({ color: object.color, opacity: object.opacity });
      else console.warn(`Liquid "${object.label}" has no color, so it is not drawn in ${container.label}.`);
    } else if (object.emoji) {
      items.push({ emoji: object.emoji });
    }
  }

  return {
    fill: { filled: true, layers, items },
    labels: inside.map(object => object.label),
  };
}

type ContainerContents = {
  fill: KitchenFill;
  labels: string[];
};
