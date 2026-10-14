import { RECIPE_INTERACTION, type CompiledRecipeStep, type RecipeInteraction, type RecipeObject } from './shared/types.ts';

/**
 * Presentation-only helpers: which objects a step draws attention to and how it
 * changes them. They read recipe data and never change gameplay state.
 */

/** Object ids to highlight for the current interaction: the step's object plus any target. */
export function focusedIdsOf(interaction: RecipeInteraction | null): ReadonlySet<string> {
  if (!interaction) return new Set<string>();
  const ids = new Set<string>([stepObjectIdOf(interaction)]);
  const target = targetIdOf(interaction);
  if (target) ids.add(target);
  return ids;
}

/**
 * The step's object as it looks before the step and after its effects. If the object is
 * removed (for example merged away), `after` falls back to the object the step created.
 */
export function getRecipeObjectBeforeAndAfter(step: CompiledRecipeStep): {
  before: RecipeObject | undefined;
  after: RecipeObject | undefined;
} {
  const objectId = stepObjectIdOf(step.interaction);
  const before = step.before.find(object => object.id === objectId);
  const after =
    step.after.find(object => object.id === objectId) ??
    step.after.find(object => !step.before.some(previous => previous.id === object.id));
  return { before, after };
}

/**
 * What the step visibly does. With a target that is not the step's object (for example eggs
 * into the bowl), `from` is the object and `to` is the target. Otherwise `to` is the object's
 * changed look after the step (for example "Butter" → "Melted butter"), or none if nothing
 * visible changed (for example a stove setting).
 */
export function getRecipeObjectTransition(step: CompiledRecipeStep): {
  from: RecipeObject | undefined;
  to: RecipeObject | undefined;
} {
  const { before, after } = getRecipeObjectBeforeAndAfter(step);
  const targetId = targetIdOf(step.interaction);
  const objectId = stepObjectIdOf(step.interaction);

  if (targetId && targetId !== objectId) {
    return { from: before, to: step.before.find(object => object.id === targetId) };
  }
  const changed = after !== undefined && after.label !== before?.label;
  return { from: before, to: changed ? after : undefined };
}

/** The object a step is about: the source for drag and stir, the subject otherwise. */
function stepObjectIdOf(interaction: RecipeInteraction): string {
  if (interaction.type === RECIPE_INTERACTION.drag || interaction.type === RECIPE_INTERACTION.stir) {
    return interaction.source;
  }
  return interaction.subject;
}

/** The container or object a step acts on (for example the bowl in "Crack the eggs"), if any. */
function targetIdOf(interaction: RecipeInteraction): string | undefined {
  switch (interaction.type) {
    case RECIPE_INTERACTION.tap:
    case RECIPE_INTERACTION.swipe:
    case RECIPE_INTERACTION.drag:
    case RECIPE_INTERACTION.stir:
      return interaction.target;
    default:
      return undefined;
  }
}
