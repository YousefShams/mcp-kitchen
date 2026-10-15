import type { KitchenFill } from '../shared/kitchenItems.ts';
import { kitchenItemSvg } from '../shared/kitchenItemSvg.ts';
import { INGREDIENT_FORM, OBJECT_KIND, type RecipeObject } from '../shared/types.ts';

const hrefCache = new Map<string, string>();

/** Cut ingredients (form `pieces`) show as a square grid of this many emoji. */
const PIECE_GRID_SIDE = 2;

export function RecipeObjectIcon({ object, size = 72, fill }: { object: RecipeObject; size?: number; fill?: KitchenFill }) {
  const toolFill = object.kind === OBJECT_KIND.tool ? (fill ?? object.fill) : undefined;
  // Liquids always draw as a blob in their color. Other ingredients draw their emoji when they have one.
  const drawsEmoji = object.kind !== OBJECT_KIND.tool && !!object.emoji && object.form !== INGREDIENT_FORM.liquid;
  if (drawsEmoji && object.form === INGREDIENT_FORM.pieces) {
    const pieceSize = size / PIECE_GRID_SIDE;
    return (
      <span
        className="object-icon object-pieces"
        style={{ width: size, height: size }}
        aria-hidden
      >
        {Array.from({ length: PIECE_GRID_SIDE * PIECE_GRID_SIDE }, (_, index) => (
          <span key={index} className="object-piece" style={{ fontSize: pieceSize * 0.72, lineHeight: 1 }}>
            {object.emoji}
          </span>
        ))}
      </span>
    );
  }
  if (drawsEmoji) {
    return (
      <span
        className="object-icon object-emoji"
        style={{ width: size, height: size, fontSize: size * 0.72, lineHeight: 1 }}
        aria-hidden
      >
        {object.emoji}
      </span>
    );
  }

  return (
    <img
      src={svgHref(objectSvg(object, toolFill))}
      alt=""
      width={size}
      height={size}
      className="object-icon"
      draggable={false}
    />
  );
}

export function svgHref(source: string, foreground = '#1a1a1a'): string {
  const key = `${foreground}\0${source}`;
  const cached = hrefCache.get(key);
  if (cached) return cached;
  const colored = source.replace(/currentColor/gi, foreground);
  const href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(colored)}`;
  hrefCache.set(key, href);
  return href;
}

/** Ingredients fall back to a generic liquid when they have no emoji. Tools draw their kitchen item SVG. */
function objectSvg(object: RecipeObject, fill?: KitchenFill): string {
  if (object.kind === OBJECT_KIND.tool) {
    if (!object.assetId) throw new Error(`Tool has no assetId: ${object.id}`);
    return kitchenItemSvg(object.assetId, fill);
  }
  return liquidBlobSvg(object.color);
}

/** A generic liquid puddle in the object's color, used when an ingredient has no artwork of its own. */
function liquidBlobSvg(color: string | undefined): string {
  const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
  const fill = color && HEX_COLOR.test(color) ? color : '#D9D2C3';
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><ellipse cx='50' cy='56' rx='36' ry='24' fill='${fill}' stroke='currentColor' stroke-width='2'/><ellipse cx='40' cy='48' rx='10' ry='5' fill='#ffffff' fill-opacity='.35'/></svg>`;
}
