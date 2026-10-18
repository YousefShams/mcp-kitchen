import { addIngredientToContainerDraw, type ItemIcon } from './shared/ingredientContainerContents.ts';
import type { KitchenFill, LiquidLayer } from './shared/kitchenItems.ts';
import { OBJECT_KIND, type RecipeObject } from './shared/types.ts';

/** It looks for objects inside each container (state)
 *  And updates the world so containers render (UI) with their contents. */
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
    addIngredientToContainerDraw(object, container.label, layers, items);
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
