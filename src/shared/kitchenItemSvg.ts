import { SVG_SOURCES, type KitchenFill, type KitchenItemId } from './kitchenItems.ts';

/** One ingredient icon, drawn from its own SVG. */
export type ItemIcon = { svg: string };

/** Rectangle inside a container or tool, in the SVG's 120 × 120 viewBox. */
export type ItemSlot = { x: number; y: number; width: number; height: number };

/**
 * Where ingredient icons go inside each container or tool, in the SVG's 120 × 120 viewBox.
 * Items with no slot are skipped with a warning.
 */
export const ITEM_SLOTS: Partial<Record<KitchenItemId, ItemSlot>> = {
  pan: { x: 36, y: 40, width: 40, height: 40 },
  pot: { x: 30, y: 62, width: 60, height: 32 },
  bakingPan: { x: 26, y: 44, width: 68, height: 32 },
  bowl: { x: 43, y: 43, width: 40, height: 40 },
  pitcher: { x: 36, y: 60, width: 48, height: 36 },
  blender: { x: 40, y: 54, width: 40, height: 34 },
};

/**
 * Where liquid layers are drawn in each container, in the SVG's 120 × 120 viewBox. Each layer is clipped to the
 * container's silhouette inside this area.
 */
export const LIQUID_AREAS: Partial<Record<KitchenItemId, ItemSlot>> = {
  pan: { x: 24, y: 28, width: 64, height: 64 },
  pot: { x: 24, y: 58, width: 72, height: 42 },
  bakingPan: { x: 22, y: 42, width: 76, height: 36 },
  bowl: { x: 34, y: 34, width: 58, height: 58 },
  blender: { x: 35, y: 56, width: 50, height: 35 },
  pitcher: { x: 30, y: 56, width: 60, height: 48 },
};

// The contents group holds the container's silhouette (its shapes are only used as a clip). It has no nested <g>,
// so a non-greedy match ends at its own closing tag. Group 1 is the silhouette markup.
const CONTENTS_GROUP = /<g id="contents">([\s\S]*?)<\/g>/;

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export const MAX_ITEM_ICONS = 5;

// Fractions of the slot for up to five icons. Fixed positions keep the same contents looking the same.
const SCATTER: readonly (readonly [number, number])[] = [
  [0.5, 0.5],
  [0.25, 0.27],
  [0.75, 0.27],
  [0.25, 0.73],
  [0.75, 0.73],
];

// Icon size as a share of the slot's shorter side.
const ICON_SCALE = 0.42;

/** Turns an ingredient's SVG into a nested `<svg>` placed at (x, y) with the given size. */
function nestedSvg(svg: string, x: string, y: string, size: string): string | null {
  const body = svg.replace(/^<\?xml[^>]*>\s*/, '');
  const openTag = /<svg\b[^>]*>/i.exec(body)?.[0];
  if (!openTag) return null;
  // Drop any size or position the icon already has, so the placement attributes are the only ones.
  const withoutPlacement = openTag.replace(/\s(?:x|y|width|height)=(?:"[^"]*"|'[^']*')/g, '');
  const placed = withoutPlacement.replace(/^<svg/i, `<svg x="${x}" y="${y}" width="${size}" height="${size}"`);
  return body.replace(openTag, placed);
}

/**
 * Markup for icons scattered inside a slot. Icons past MAX_ITEM_ICONS are skipped with a warning,
 * and so are icons whose SVG has no `<svg>` element.
 */
export function contentsMarkup(icons: readonly ItemIcon[], slot: ItemSlot): string {
  if (icons.length > MAX_ITEM_ICONS) {
    console.warn(`Showing ${MAX_ITEM_ICONS} of ${icons.length} icons; the rest are skipped.`);
  }
  const size = Math.min(slot.width, slot.height) * ICON_SCALE;
  return icons
    .slice(0, MAX_ITEM_ICONS)
    .map((icon, index) => {
      const [fx, fy] = SCATTER[index] ?? [0.5, 0.5];
      const cx = slot.x + fx * slot.width;
      const cy = slot.y + fy * slot.height;
      const nested = nestedSvg(icon.svg, (cx - size / 2).toFixed(2), (cy - size / 2).toFixed(2), size.toFixed(2));
      if (nested) return nested;
      console.warn('Skipping an icon whose SVG has no <svg> element.');
      return '';
    })
    .join('');
}

/**
 * Splits the liquid area into equal bands, one per layer, bottom layer first. The bands are clipped to the
 * silhouette. Layers with an invalid color are skipped with a warning. Returns '' when no layer is left.
 */
function liquidMarkup(layers: readonly string[], area: ItemSlot, silhouette: string): string {
  const valid = layers.filter(color => {
    if (HEX_COLOR.test(color)) return true;
    console.warn(`Skipping liquid layer "${color}": needs a #rrggbb color.`);
    return false;
  });
  if (valid.length === 0) return '';
  const bandHeight = area.height / valid.length;
  const bands = valid
    .map((color, index) => {
      const y = area.y + area.height - (index + 1) * bandHeight;
      return `<rect x="${area.x}" y="${y.toFixed(2)}" width="${area.width}" height="${bandHeight.toFixed(2)}" fill="${color}"/>`;
    })
    .join('');
  return `<clipPath id="liquid">${silhouette}</clipPath><g clip-path="url(#liquid)">${bands}</g>`;
}

/** Returns self-contained SVG markup for one item in the requested state. */
export function kitchenItemSvg(id: KitchenItemId, fill: KitchenFill = { filled: false }): string {
  const source = SVG_SOURCES[id];
  if (!fill.filled) return source.replace(CONTENTS_GROUP, '');

  // Liquid layers replace the contents group; icons are drawn on top of them.
  const layers = fill.layers ?? [];
  const area = LIQUID_AREAS[id];
  let base = source.replace(CONTENTS_GROUP, '');
  if (layers.length > 0) {
    if (area) {
      base = source.replace(CONTENTS_GROUP, (_group, silhouette: string) => liquidMarkup(layers, area, silhouette));
    } else {
      console.warn(`"${id}" has no liquid area. Skipping ${layers.length} layer(s).`);
    }
  }

  const items = fill.items ?? [];
  if (items.length === 0) return base;
  const slot = ITEM_SLOTS[id];
  if (!slot) {
    console.warn(`"${id}" has no item slot. Skipping ${items.length} item(s).`);
    return base;
  }
  return base.replace(/<\/svg>\s*$/, `${contentsMarkup(items, slot)}</svg>`);
}
