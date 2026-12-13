import { withContainerPresentation } from './containerContents.ts';
import { resolveAction } from './recipeActionPlanner.ts';
import { kitchenItemLabel } from './shared/kitchenItemCatalog.ts';
import {
  OBJECT_KIND,
  RECIPE_ACTION,
  RECIPE_EFFECT,
  RECIPE_EFFECT_OP,
  parseRecipeFile,
  recipeValidationMessage,
  type CompileResult,
  type Recipe,
  type RecipeEffect,
  type RecipeInteraction,
  type RecipeObject,
  type RecipeProgram,
  type RecipeStep,
  type CompiledRecipeStep,
} from './shared/types.ts';

/**
 * Recipe compile: parse JSON, derive effects/interactions from actions,
 * and build each step's before/after worlds.
 */

/** Public entry: parse unknown JSON into a program or return a failure message. */
export function compileRecipe(candidate: unknown): CompileResult {
  const parsed = parseRecipeFile(candidate);
  if (!parsed.success) {
    return { ok: false, failure: { message: recipeValidationMessage(parsed.issues) } };
  }
  try {
    return { ok: true, program: buildRecipeProgram(parsed.output) };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid recipe';
    return { ok: false, failure: { message } };
  }
}

function resolveStepEffectsAndInteraction(
  step: RecipeStep,
  world: RecipeObject[],
): { effects: RecipeEffect[]; interaction: RecipeInteraction; hint: string } {
  const resolved = resolveAction(step.action, world);
  return {
    effects: resolved.effects,
    interaction: step.interaction ?? resolved.interaction,
    hint: resolved.hint,
  };
}

function getRecipeObject(world: RecipeObject[], id: unknown): RecipeObject {
  const object = world.find(candidate => candidate.id === id);
  if (!object) throw new Error(`Unknown object: ${String(id)}`);
  return object;
}

function applyMove(world: RecipeObject[], effect: Record<string, unknown>): void {
  const object = getRecipeObject(world, effect[RECIPE_EFFECT.object]);
  const container = getRecipeObject(world, effect[RECIPE_EFFECT.container]);
  object.location = container.id;
}

function applyChange(world: RecipeObject[], effect: Record<string, unknown>): void {
  const object = getRecipeObject(world, effect[RECIPE_EFFECT.object]);
  Object.assign(object, structuredClone(effect[RECIPE_EFFECT.values]));
}

function applyMerge(world: RecipeObject[], effect: Record<string, unknown>): void {
  const objects = effect[RECIPE_EFFECT.objects] as unknown[];
  const output = effect[RECIPE_EFFECT.output];
  const inputs = objects.map(id => getRecipeObject(world, id));
  const remaining = world.filter(object => !objects.includes(object.id));
  const merged = structuredClone(output) as RecipeObject;
  if (inputs[0]?.location) merged.location = inputs[0].location;
  const next = [...remaining.filter(object => object.id !== merged.id), merged];
  world.splice(0, world.length, ...next);
}

function applyRemove(world: RecipeObject[], effect: Record<string, unknown>): void {
  const id = effect[RECIPE_EFFECT.object];
  const index = world.findIndex(object => object.id === id);
  if (index === -1) throw new Error(`Unknown object: ${String(id)}`);
  world.splice(index, 1);
}

/** Runs a step's effect list on a cloned world, in order. */
function applyRecipeEffects(before: RecipeObject[], effects: RecipeEffect[]): RecipeObject[] {
  const world = structuredClone(before);
  for (const effect of effects) {
    switch (effect.op) {
      case RECIPE_EFFECT_OP.move:
        applyMove(world, effect);
        break;
      case RECIPE_EFFECT_OP.change:
        applyChange(world, effect);
        break;
      case RECIPE_EFFECT_OP.merge:
        applyMerge(world, effect);
        break;
      case RECIPE_EFFECT_OP.remove:
        applyRemove(world, effect);
        break;
    }
  }
  return world;
}

/**
 * A mix needs its sources inside the mix target. Each source not already there gets a transfer
 * step right before the mix, so recipe JSON only describes the mix itself.
 */
function addMissingMixSourceSteps(step: RecipeStep, index: number, world: RecipeObject[]): RecipeStep[] {
  if (step.action.type !== RECIPE_ACTION.mix) return [];
  const { sources, target } = step.action;
  const targetName = getRecipeObject(world, target).label.toLowerCase();
  return sources
    .filter(sourceId => getRecipeObject(world, sourceId).location !== target)
    .map(sourceId => {
      const sourceName = getRecipeObject(world, sourceId).label.toLowerCase();
      return {
        id: `step-${index}-add-${sourceId}`,
        label: `Add ${sourceName}`,
        description: `Put ${sourceName} in the ${targetName}.`,
        action: { type: RECIPE_ACTION.transfer, source: sourceId, target },
      };
    });
}

/** Resolves one step against the current world, records it, and returns the world after it. */
function compileStep(step: RecipeStep, world: RecipeObject[], steps: CompiledRecipeStep[]): RecipeObject[] {
  const { effects, interaction, hint } = resolveStepEffectsAndInteraction(step, world);
  const after = withContainerPresentation(applyRecipeEffects(world, effects));
  steps.push({
    id: step.id,
    label: step.label,
    description: step.description,
    hint,
    action: step.action,
    interaction,
    effects,
    before: world,
    after,
  });
  return after;
}

function buildRecipeProgram(file: Recipe): RecipeProgram {
  const objects: RecipeObject[] = [
    ...file.ingredients.map(ingredient => ({ ...ingredient, kind: OBJECT_KIND.ingredient })),
    ...file.tools.map(tool => ({
      id: tool.id,
      label: kitchenItemLabel(tool.assetId),
      kind: OBJECT_KIND.tool,
      assetId: tool.assetId,
    })),
  ];

  const seenIds = new Set<string>();
  for (const object of objects) {
    if (seenIds.has(object.id)) throw new Error(`Duplicate object id: ${object.id}`);
    seenIds.add(object.id);
  }

  const recipe: Recipe = {
    title: file.title,
    ingredients: file.ingredients,
    tools: file.tools,
    steps: [],
    schemaVersion: file.schemaVersion ?? 3,
  };

  let world = withContainerPresentation(structuredClone(objects));
  const steps: CompiledRecipeStep[] = [];

  for (const [index, fileStep] of file.steps.entries()) {
    for (const implicitStep of addMissingMixSourceSteps(fileStep, index, world)) {
      world = compileStep(implicitStep, world, steps);
    }
    world = compileStep(fileStep, world, steps);
    recipe.steps.push({
      id: fileStep.id,
      label: fileStep.label,
      description: fileStep.description,
      action: fileStep.action,
      interaction: fileStep.interaction,
    });
  }

  return { recipe, steps, finalWorld: world };
}
