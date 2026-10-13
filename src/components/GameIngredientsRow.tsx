import type { RecipeObject } from '../types.ts';
import { RecipeObjectIcon } from './RecipeObjectIcon.tsx';

type GameIngredientsRowProps = {
  items: RecipeObject[];
  focusedIds: ReadonlySet<string>;
};

/** Bottom strip of the objects currently on the counter. Focused objects are highlighted. */
export function GameIngredientsRow({ items, focusedIds }: GameIngredientsRowProps) {
  return (
    <ul className="ingredient-tray">
      {items.map(object => (
        <li key={object.id} className="object-chip" data-focused={focusedIds.has(object.id)}>
          <RecipeObjectIcon object={object} size={56} />
          <span>{object.label}</span>
        </li>
      ))}
    </ul>
  );
}
