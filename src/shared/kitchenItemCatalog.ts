/** Kitchen item ids and labels shared by the recipe schema and the browser renderer. */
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

/** Default vessel art for a liquid ingredient on the counter (needs a `LIQUID_AREAS` entry in kitchenItemSvg). */
export const LIQUID_COUNTER_VESSEL = 'pitcher' satisfies KitchenItemId;

export function kitchenItemLabel(id: KitchenItemId): string {
  return KITCHEN_ITEMS.find(item => item.id === id)?.label ?? id;
}
