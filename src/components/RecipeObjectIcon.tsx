import { kitchenItemSvg } from '../shared/kitchenItems.ts';
import { OBJECT_KIND, type RecipeObject } from '../shared/types.ts';

const hrefCache = new Map<string, string>();

export function svgHref(source: string, foreground = '#1a1a1a'): string {
  const key = `${foreground}\0${source}`;
  const cached = hrefCache.get(key);
  if (cached) return cached;
  const colored = source.replace(/currentColor/gi, foreground);
  const href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(colored)}`;
  hrefCache.set(key, href);
  return href;
}

/** Ingredients draw their own SVG. Tools draw the kitchen item SVG named by their `assetId`. */
function objectSvg(object: RecipeObject): string {
  if (object.kind === OBJECT_KIND.tool) {
    if (!object.assetId) throw new Error(`Tool has no assetId: ${object.id}`);
    return kitchenItemSvg(object.assetId);
  }
  return object.svg ?? '';
}

export function RecipeObjectIcon({ object, size = 72 }: { object: RecipeObject; size?: number }) {
  return (
    <img
      src={svgHref(objectSvg(object))}
      alt=""
      width={size}
      height={size}
      className="object-icon"
      draggable={false}
    />
  );
}
