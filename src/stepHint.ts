import type { RecipeObject } from './shared/types.ts';

/**
 * Text for the in-game instruction shown above the Perform button. The action planner (recipeActionPlanner.ts)
 * picks the template for each action and fills it with names from the world. Recipe JSON never writes this text.
 */

/** Lowercase label of an object in the world, for example "egg mixture". Falls back to the id when unknown. */
export function nameIn(id: string | undefined, world: readonly RecipeObject[]): string {
  if (!id) return '';
  const object = world.find(candidate => candidate.id === id);
  return object ? object.label.toLowerCase() : id;
}

export function tapHint(name: string, count: number): string {
  return `Tap the ${name} ${count} times.`;
}

export function swipeHint(name: string, count: number): string {
  return `Swipe the ${name} ${count} times.`;
}

export function dragHint(name: string, targetName: string): string {
  return `Drag the ${name} into the ${targetName}.`;
}

export function stirHint(toolName: string, targetName: string): string {
  return `Drag the ${toolName} in circles inside the ${targetName}.`;
}

export function chooseHint(amount: number, unit: string | undefined): string {
  const suffix = unit ? ` ${unit}` : '';
  return `Choose ${amount}${suffix}.`;
}

const HEAT_LEVELS = ['low', 'low-medium', 'medium', 'medium-high', 'high'] as const;

export function heatLevel(value: number, min: number, max: number): string | undefined {
  if (max <= min) return undefined;
  const fraction = Math.min(1, Math.max(0, (value - min) / (max - min)));
  const band = Math.min(HEAT_LEVELS.length - 1, Math.floor(fraction * HEAT_LEVELS.length));
  return HEAT_LEVELS[band];
}

/** True when the slider target is on the cold side of the range (for example chill in the fridge). */
export function isCoolingTarget(target: number, min: number, max: number): boolean {
  if (max <= min) return false;
  return target < (min + max) / 2;
}

export function heatHint(
  name: string,
  setting: string,
  level: string | undefined,
  target: number,
  min: number,
  max: number,
): string {
  const verb = isCoolingTarget(target, min, max) ? 'Cool' : 'Heat';
  if (!level) return `${verb} the ${name} to ${setting.toLowerCase()}.`;
  return `${verb} the ${name} to ${level}. '${setting.toLowerCase()}'`;
}

export function waitHint(name: string, verb: 'melt' | 'cook' | undefined): string {
  return verb ? `Wait for the ${name} to ${verb}.` : `Wait for the ${name}.`;
}
