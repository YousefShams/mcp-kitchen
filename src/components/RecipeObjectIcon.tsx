import {
  buildObjectIconView,
  OBJECT_ICON_KIND,
  PIECE_GRID_SIDE,
  toSvgDataUrl,
} from '../shared/ingredientPresentation.ts';
import type { KitchenFill } from '../shared/kitchenItems.ts';
import type { RecipeObject } from '../shared/types.ts';

export { toSvgDataUrl } from '../shared/ingredientPresentation.ts';

export function RecipeObjectIcon({
  object,
  size = 72,
  fill,
  world,
}: {
  object: RecipeObject;
  size?: number;
  fill?: KitchenFill;
  world?: readonly RecipeObject[];
}) {
  const view = buildObjectIconView(object, { fill, world });

  if (view.kind === OBJECT_ICON_KIND.emoji) {
    if (view.pieces) {
      const pieceSize = size / PIECE_GRID_SIDE;
      return (
        <span
          className="object-icon object-pieces"
          style={{ width: size, height: size }}
          aria-hidden
        >
          {Array.from({ length: PIECE_GRID_SIDE * PIECE_GRID_SIDE }, (_, index) => (
            <span key={index} className="object-piece" style={{ fontSize: pieceSize * 0.72, lineHeight: 1 }}>
              {view.emoji}
            </span>
          ))}
        </span>
      );
    }
    return (
      <span
        className="object-icon object-emoji"
        style={{ width: size, height: size, fontSize: size * 0.72, lineHeight: 1 }}
        aria-hidden
      >
        {view.emoji}
      </span>
    );
  }

  return (
    <img
      src={toSvgDataUrl(view.markup)}
      alt=""
      width={size}
      height={size}
      className="object-icon"
      draggable={false}
    />
  );
}
