import {
  OBJECT_KIND,
  RECIPE_ACTION,
  RECIPE_EFFECT_OP,
  RECIPE_INTERACTION,
  type CompiledRecipeStep,
  type RecipeAction,
  type RecipeInteraction,
  type RecipeObject,
} from './shared/types.ts';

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
  if (actor && receiver && actor.id === receiver.id) {
    return { from: stepPictureFor(actor, step.before), to: undefined };
  }
  return {
    from: actor ? stepPictureFor(actor, step.before) : undefined,
    to: receiver ? stepPictureFor(receiver, step.before) : undefined,
  };
}

/** Board art shows the container when an ingredient already lives inside a tool. */
function stepPictureFor(object: RecipeObject, world: readonly RecipeObject[]): StepPicture {
  return { object: objectForStepPicture(object, world), world };
}

function objectForStepPicture(object: RecipeObject, world: readonly RecipeObject[]): RecipeObject {
  if (object.kind === OBJECT_KIND.ingredient && object.location !== undefined) {
    const container = world.find(candidate => candidate.id === object.location);
    if (container) return container;
  }
  return object;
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
 * Stir / mix: before container (once) → merge output after. With no merge output, only the before state.
 */
function stirTransition(step: CompiledRecipeStep, targetId: string): {
  from: StepPicture | undefined;
  to: StepPicture | undefined;
} {
  const sourceId = stepObjectIdOf(step.interaction);
  const before = step.before.find(object => object.id === targetId)
    ?? step.before.find(object => object.id === sourceId);
  const from = before ? stepPictureFor(before, step.before) : undefined;
  const merge = step.effects.find(effect => effect.op === RECIPE_EFFECT_OP.merge);
  const outputAfter = merge ? step.after.find(object => object.id === merge.output.id) : undefined;
  if (outputAfter) {
    return { from, to: stepPictureFor(outputAfter, step.after) };
  }
  return { from, to: undefined };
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
