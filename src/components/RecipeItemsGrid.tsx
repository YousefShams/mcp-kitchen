import { RecipeObjectIcon } from './RecipeObjectIcon.tsx';
import type { RecipeObject } from '../types.ts';

type RecipeItemsGridProps = {
  items: RecipeObject[];
  highlightedIds?: ReadonlySet<string>;
};

export function RecipeItemsGrid({ items, highlightedIds }: RecipeItemsGridProps) {
  return (
    <div className="world">
      {items.map(object => (
        <figure
          key={object.id}
          className={`world-item${highlightedIds?.has(object.id) ? ' highlighted' : ''}`}
        >
          <RecipeObjectIcon object={object} />
          <figcaption>{object.label}</figcaption>
        </figure>
      ))}
    </div>
  );
}
