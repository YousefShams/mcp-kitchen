import { RECIPE_ACTION, RECIPE_INTERACTION, type CompiledRecipeStep, type RecipeAction, type RecipeInteraction,  type RecipeObject } from './shared/types.ts';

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

/** One side of a step visual: the object to draw (container fill is on the object from compile). */
export type StepPicture = { object: RecipeObject; world: readonly RecipeObject[] };

/**
 * The step reads as "actor goes to receiver". The actor is the thing doing or moving (a knife,
 * bread, a stirring spoon). The receiver is what it goes to, drawn as it looks before the step,
 * so the player sees where the actor is going. Steps with no receiver show only the subject.
 */
export function getRecipeObjectTransition(step: CompiledRecipeStep): {
  from: StepPicture | undefined;
  to: StepPicture | undefined;
} {
  const targetId = targetIdOf(step.interaction);
  if (step.interaction.type === RECIPE_INTERACTION.stir && targetId) {
    return stirTransition(step, targetId);
  }
  const { actorId, receiverId } = transitionIdsOf(step.action);
  const actor = step.before.find(object => object.id === actorId);
  const receiver = receiverId ? step.before.find(object => object.id === receiverId) : undefined;
  return {
    from: actor ? { object: actor, world: step.before } : undefined,
    to: receiver ? { object: receiver, world: step.before } : undefined,
  };
}

/** Who acts and who receives it, per action. Cut: the tool cuts the source. Crack, transfer, squeeze: source goes to target. */
function transitionIdsOf(action: RecipeAction): { actorId: string | undefined; receiverId: string | undefined } {
  switch (action.type) {
    case RECIPE_ACTION.cut:
      return action.tool
        ? { actorId: action.tool, receiverId: action.source }
        : { actorId: action.source, receiverId: undefined };
    case RECIPE_ACTION.crack:
    case RECIPE_ACTION.transfer:
    case RECIPE_ACTION.squeeze:
      return { actorId: action.source, receiverId: action.target };
    case RECIPE_ACTION.mix:
      return { actorId: action.tool, receiverId: action.target };
    default:
      // Heat, melt, cook, measure, and similar steps act on one object and have no receiver.
      return { actorId: 'subject' in action ? action.subject : action.source, receiverId: undefined };
  }
}

/**
 * A stir shows the stirring tool as the source, and the target container as it looks before
 * the stir, so the player sees what is being mixed.
 */
function stirTransition(step: CompiledRecipeStep, targetId: string): {
  from: StepPicture | undefined;
  to: StepPicture | undefined;
} {
  const sourceId = stepObjectIdOf(step.interaction);
  const tool = step.before.find(object => object.id === sourceId);
  const target = step.before.find(object => object.id === targetId);
  return {
    from: tool ? { object: tool, world: step.before } : undefined,
    to: target ? { object: target, world: step.before } : undefined,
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
