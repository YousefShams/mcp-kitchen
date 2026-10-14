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
  const after = step.after.find(object => object.id === objectId) ??
    step.after.find(object => !step.before.some(previous => previous.id === object.id));
  return { before, after };
}

/** One side of a step visual: the object to draw (container fill is on the object from compile). */
export type StepPicture = { object: RecipeObject; world: readonly RecipeObject[] };

/**
 * Returns before/after images of the object and its container (if any).
 * No 'to' image if there's no visible change or container.
 */
export function getRecipeObjectTransition(step: CompiledRecipeStep): {
  from: StepPicture | undefined;
  to: StepPicture | undefined;
} {
  const objectId = stepObjectIdOf(step.interaction);
  const targetId = targetIdOf(step.interaction);
  const { before, after } = getRecipeObjectBeforeAndAfter(step);

  // Where the object is. Before the step, only its location counts. After the step, a target
  // container counts when the object has no location (for example eggs cracked into the bowl).
  const placeBeforeId = before?.location;
  const placeAfterId = after?.location ?? (targetId && targetId !== objectId ? targetId : undefined);

  const fromPlace = placeBeforeId ? step.before.find(object => object.id === placeBeforeId) : undefined;
  const from = fromPlace ?? before;

  const toPlace = placeAfterId ? step.after.find(object => object.id === placeAfterId) : undefined;
  const changed = after !== undefined && after.label !== before?.label;
  const toObject = toPlace ?? (changed ? after : undefined);

  return {
    from: from ? { object: from, world: step.before } : undefined,
    to: toObject ? { object: toObject, world: step.after } : undefined,
  };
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
