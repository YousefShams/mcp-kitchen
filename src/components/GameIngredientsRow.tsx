import { useEffect, useRef } from 'react';
import { filterCounterTrayObjects } from '../shared/ingredientPresentation.ts';
import { OBJECT_KIND, type RecipeObject } from '../shared/types.ts';
import { RecipeObjectIcon } from './RecipeObjectIcon.tsx';

type GameIngredientsRowProps = {
  items: RecipeObject[];
  focusedIds: ReadonlySet<string>;
};

/**
 * Bottom strip of the objects currently on the counter. Focused objects move to the start of the row
 * so they are always visible; the rest keep their order.
 */
export function GameIngredientsRow({ items: world, focusedIds }: GameIngredientsRowProps) {
  const items = filterCounterTrayObjects(world);
  const trayRef = useRef<HTMLUListElement>(null);
  const focusKey = [...focusedIds].join('|');

  // The row scrolls sideways. Going back to the start whenever the focus changes keeps the focused objects in view.
  useEffect(() => {
    trayRef.current?.scrollTo({ left: 0 });
  }, [focusKey]);

  const ordered = [...items].sort(
    (a, b) => Number(focusedIds.has(b.id)) - Number(focusedIds.has(a.id)),
  );

  return (
    <ul className="ingredient-tray" ref={trayRef}>
      {ordered.map(object => (
        <li key={object.id} className="object-chip" data-focused={focusedIds.has(object.id)}>
          <RecipeObjectIcon object={object} size={56} world={world} />
          <span>{object.label}</span>
          {object.kind === OBJECT_KIND.tool && object.insideLabels && object.insideLabels.length > 0 && (
            <span className="object-contents">{object.insideLabels.join(', ')}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
