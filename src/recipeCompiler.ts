import { RECIPE_EFFECT, RECIPE_EFFECT_OP, RECIPE_INTERACTION, parseRecipeFile, recipeValidationMessage, type CompileResult, type Recipe, type RecipeObject, type RecipeProgram, type RecipeStep, type CompiledRecipeStep } from './types.ts';

/**
 * Recipe compile: validate JSON, check rules the schema cannot express, plan each step's
 * before/after worlds, and apply declared effects. Pure: runs in the UI and on the server.
 */

/** Public entry: parse unknown JSON into a program or return a failure message. */
export function compileRecipe(candidate: unknown): CompileResult {
  const parsed = parseRecipeFile(candidate);
  if (!parsed.success) {
    return { ok: false, failure: { message: recipeValidationMessage(parsed.error) } };
  }
  try {
    return { ok: true, program: buildRecipeProgram(parsed.data) };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid recipe';
    return { ok: false, failure: { message } };
  }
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

/** Runs a step's effect list on a cloned world, in order. */
function applyRecipeEffects(before: RecipeObject[], effects: RecipeStep['effects']): RecipeObject[] {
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
    }
  }
  return world;
}

/** Rules the schema cannot express: unique object ids and a slider target the player can reach. */
function assertRecipeRules(file: Recipe): void {
  const seen = new Set<string>();
  for (const object of file.objects) {
    if (seen.has(object.id)) throw new Error(`Duplicate object id: ${object.id}`);
    seen.add(object.id);
  }
  for (const step of file.steps) {
    const interaction = step.interaction;
    if (interaction.type !== RECIPE_INTERACTION.value) continue;
    const { min, max, step: stepSize, target } = interaction;
    if (min > max) throw new Error(`Step "${step.label}": min must be <= max`);
    if (target < min || target > max) throw new Error(`Step "${step.label}": target ${target} is outside ${min}..${max}`);
    const steps = (target - min) / stepSize;
    if (Math.abs(steps - Math.round(steps)) > 1e-6) {
      throw new Error(`Step "${step.label}": target ${target} is not reachable from ${min} in steps of ${stepSize}`);
    }
  }
}

function buildRecipeProgram(file: Recipe): RecipeProgram {
  assertRecipeRules(file);

  const objects = file.objects.map(object => ({ ...object }));

  const recipe: Recipe = {
    title: file.title,
    objects,
    steps: [],
  };

  let world = structuredClone(objects);
  const steps: CompiledRecipeStep[] = [];

  for (const step of file.steps) {
    const recipeStep: RecipeStep = {
      label: step.label,
      hint: step.hint,
      interaction: step.interaction,
      effects: step.effects,
    };
    const after = applyRecipeEffects(world, step.effects);
    steps.push({ ...recipeStep, before: world, after });
    world = after;
    recipe.steps.push(recipeStep);
  }

  return { recipe, steps, finalWorld: world };
}
