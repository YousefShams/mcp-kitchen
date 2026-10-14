import type { KitchenFill } from '../shared/kitchenItems.ts';
import { kitchenItemSvg } from '../shared/kitchenItemSvg.ts';
import { OBJECT_KIND, type RecipeObject } from '../shared/types.ts';

const hrefCache = new Map<string, string>();

export function RecipeObjectIcon({ object, size = 72, fill }: { object: RecipeObject; size?: number; fill?: KitchenFill }) {
  const toolFill = object.kind === OBJECT_KIND.tool ? (fill ?? object.fill) : undefined;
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

/** Ingredients draw their own SVG, or a generic liquid if they have none. Tools draw the kitchen item SVG named by their `assetId`, with the given fill. */
function objectSvg(object: RecipeObject, fill?: KitchenFill): string {
  if (object.kind === OBJECT_KIND.tool) {
    if (!object.assetId) throw new Error(`Tool has no assetId: ${object.id}`);
    return kitchenItemSvg(object.assetId, fill);
  }
  return object.svg ?? liquidBlobSvg(object.color);
}

/** A generic liquid puddle in the object's color, used when an ingredient has no artwork of its own. */
function liquidBlobSvg(color: string | undefined): string {
  const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
  const fill = color && HEX_COLOR.test(color) ? color : '#D9D2C3';
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><ellipse cx='50' cy='56' rx='36' ry='24' fill='${fill}' stroke='currentColor' stroke-width='2'/><ellipse cx='40' cy='48' rx='10' ry='5' fill='#ffffff' fill-opacity='.35'/></svg>`;
}
