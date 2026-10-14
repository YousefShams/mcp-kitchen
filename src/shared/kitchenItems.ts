import type { ItemIcon } from './kitchenItemSvg.ts';
import { KITCHEN_ITEMS, kitchenItemLabel, type KitchenItemId } from './kitchenItemCatalog.ts';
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

export { KITCHEN_ITEMS, kitchenItemLabel };
export type { KitchenItemId };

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