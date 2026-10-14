import type { ItemIcon } from './kitchenItemSvg.ts';
import stove from '../assets/kitchen/stove.svg?raw';
import oven from '../assets/kitchen/oven.svg?raw';
import refrigerator from '../assets/kitchen/refrigerator.svg?raw';
import pan from '../assets/kitchen/pan.svg?raw';
import pot from '../assets/kitchen/pot.svg?raw';
import bakingPan from '../assets/kitchen/baking-pan.svg?raw';
import bowl from '../assets/kitchen/bowl.svg?raw';
import knife from '../assets/kitchen/knife.svg?raw';
import cuttingBoard from '../assets/kitchen/cutting-board.svg?raw';
import grater from '../assets/kitchen/grater.svg?raw';
import spoon from '../assets/kitchen/spoon.svg?raw';
import spatula from '../assets/kitchen/spatula.svg?raw';
import strainer from '../assets/kitchen/strainer.svg?raw';
import blender from '../assets/kitchen/blender.svg?raw';
import whisk from '../assets/kitchen/whisk.svg?raw';
import rollingPin from '../assets/kitchen/rolling-pin.svg?raw';
import pipingBag from '../assets/kitchen/piping-bag.svg?raw';
import pitcher from '../assets/kitchen/pitcher.svg?raw';
import glassCup from '../assets/kitchen/glass-cup.svg?raw';
import plate from '../assets/kitchen/plate.svg?raw';

/**
 * All kitchen items. Items whose SVG has a `<g id="contents">` group take a color fill, and items with an
 * `ITEM_SLOTS` entry take icons. Every other item is one drawing.
 */
export const KITCHEN_ITEMS = [
  { id: 'stove', label: 'Stove' },
  { id: 'oven', label: 'Oven' },
  { id: 'refrigerator', label: 'Refrigerator' },
  { id: 'pan', label: 'Pan' },
  { id: 'pot', label: 'Pot' },
  { id: 'bakingPan', label: 'Baking pan' },
  { id: 'bowl', label: 'Bowl' },
  { id: 'knife', label: 'Knife' },
  { id: 'cuttingBoard', label: 'Cutting board' },
  { id: 'grater', label: 'Grater' },
  { id: 'spoon', label: 'Spoon' },
  { id: 'spatula', label: 'Spatula' },
  { id: 'strainer', label: 'Strainer' },
  { id: 'blender', label: 'Blender' },
  { id: 'whisk', label: 'Whisk' },
  { id: 'rollingPin', label: 'Rolling pin' },
  { id: 'pipingBag', label: 'Piping bag' },
  { id: 'pitcher', label: 'Pitcher' },
  { id: 'glassCup', label: 'Glass cup' },
  { id: 'plate', label: 'Plate' },
] as const;

export type KitchenItemId = (typeof KITCHEN_ITEMS)[number]['id'];

export function kitchenItemLabel(id: KitchenItemId): string {
  return KITCHEN_ITEMS.find(item => item.id === id)?.label ?? id;
}

/**
 * What the item holds. `layers` are liquid colors, bottom layer first; each takes an equal share of the container.
 * `items` are icons drawn on top. Items without a contents group ignore `layers`, and items without an
 * ITEM_SLOTS entry skip their icons.
 */
/** One liquid layer: a `#rrggbb` color and an opacity from 0 to 1 (missing means fully opaque). */
export type LiquidLayer = { color: string; opacity?: number };

export type KitchenFill =
  | { filled: false }
  | { filled: true; layers?: readonly LiquidLayer[]; items?: readonly ItemIcon[] };

export const SVG_SOURCES: Record<KitchenItemId, string> = {
  stove,
  oven,
  refrigerator,
  pan,
  pot,
  bakingPan,
  bowl,
  knife,
  cuttingBoard,
  grater,
  spoon,
  spatula,
  strainer,
  blender,
  whisk,
  rollingPin,
  pipingBag,
  pitcher,
  glassCup,
  plate,
};