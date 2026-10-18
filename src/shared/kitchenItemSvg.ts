import { SVG_SOURCES, type KitchenFill, type KitchenItemId, type LiquidLayer } from './kitchenItems.ts';
import { renderContainerSlotIcon, type ItemIcon } from './ingredientPresentation.ts';

export type { ItemIcon };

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
  glassCup: { x: 38, y: 37, width: 44, height: 57 },
  plate: { x: 25, y: 35, width: 70, height: 50 },
  strainer: { x: 24, y: 42, width: 44, height: 36 },
  cuttingBoard: { x: 26, y: 42, width: 68, height: 28 },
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
  glassCup: { x: 32, y: 30, width: 56, height: 70 },
  plate: { x: 24, y: 36, width: 72, height: 48 },
  strainer: { x: 20, y: 38, width: 52, height: 44 },
};

// The contents group holds the container's silhouette (its shapes are only used as a clip). It has no nested <g>,
// so a non-greedy match ends at its own closing tag. Group 1 is the silhouette markup.
const CONTENTS_GROUP = /<g id="contents">([\s\S]*?)<\/g>/;

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export const MAX_ITEM_ICONS = 5;

// Grid of cells for each icon count, filled in reading order. One icon takes the whole slot, and more
// icons split it into equal cells: two take halves, four take quarters.
function gridFor(count: number): { cols: number; rows: number } {
  if (count <= 3) return { cols: count, rows: 1 };
  if (count === 4) return { cols: 2, rows: 2 };
  return { cols: 3, rows: 2 };
}

// When several icons share the slot, each icon uses this share of its cell. The rest is the gap between icons.
const SHARED_ICON_SCALE = 0.9;

function escapeXml(value: string): string {
  return value.replace(/[<>&'"]/g, character => {
    switch (character) {
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '&':
        return '&amp;';
      case "'":
        return '&apos;';
      default:
        return '&quot;';
    }
  });
}

/** Places an ingredient emoji at the center of a contents cell. */
function emojiMarkup(emoji: string, x: string, y: string, size: string): string {
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central" fill="currentColor" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">${escapeXml(emoji)}</text>`;
}

/**
 * Markup for icons laid out in equal cells inside a slot. One icon fills the slot, and more share it.
 * Icons past MAX_ITEM_ICONS are skipped with a warning.
 */
export function contentsMarkup(icons: readonly ItemIcon[], slot: ItemSlot): string {
  if (icons.length > MAX_ITEM_ICONS) {
    console.warn(`Showing ${MAX_ITEM_ICONS} of ${icons.length} icons; the rest are skipped.`);
  }
  const shown = icons.slice(0, MAX_ITEM_ICONS);
  if (shown.length === 0) return '';

  const { cols, rows } = gridFor(shown.length);
  const cellWidth = slot.width / cols;
  const cellHeight = slot.height / rows;
  const scale = shown.length === 1 ? 1 : SHARED_ICON_SCALE;
  const size = Math.min(cellWidth, cellHeight) * scale;
  return shown
    .map((icon, index) => {
      const cx = slot.x + ((index % cols) + 0.5) * cellWidth;
      const cy = slot.y + (Math.floor(index / cols) + 0.5) * cellHeight;
      return renderContainerSlotIcon(icon, cx, cy, size, emojiMarkup);
    })
    .join('');
}

/**
 * Splits the liquid area into equal bands, one per layer, bottom layer first. The bands are clipped to the
 * silhouette. Layers with an invalid color are skipped with a warning. Returns '' when no layer is left.
 */
function liquidMarkup(layers: readonly LiquidLayer[], area: ItemSlot, silhouette: string): string {
  const valid = layers.filter(layer => {
    if (HEX_COLOR.test(layer.color)) return true;
    console.warn(`Skipping liquid layer "${layer.color}": needs a #rrggbb color.`);
    return false;
  });
  if (valid.length === 0) return '';
  const bandHeight = area.height / valid.length;
  // The container's root <svg> sets stroke, which bands would inherit and draw as an ink line on every
  // edge. stroke="none" keeps the bands to their fill only.
  const bands = valid
    .map((layer, index) => {
      const y = area.y + area.height - (index + 1) * bandHeight;
      const opacity = layer.opacity !== undefined && layer.opacity < 1 ? ` fill-opacity="${layer.opacity}"` : '';
      return `<rect x="${area.x}" y="${y.toFixed(2)}" width="${area.width}" height="${bandHeight.toFixed(2)}" fill="${layer.color}"${opacity} stroke="none"/>`;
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
