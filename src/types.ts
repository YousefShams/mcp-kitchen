import * as v from 'valibot';
import { CUT_SIZE, CUT_TECHNIQUE } from './recipeConstants.ts';

/** Builds a Valibot picklist from a string-valued const object (single source of truth). */
function picklistFrom<const T extends Record<string, string>>(values: T) {
  const options = Object.values(values) as [T[keyof T], ...T[keyof T][]];
  return v.picklist(options);
}

/** Interaction `type` strings in recipe JSON; used in compiler, gameplay, and UI. */
export const RECIPE_INTERACTION = {
  tap: 'tap',
  drag: 'drag',
  stir: 'stir',
  swipe: 'swipe',
  value: 'value',
  wait: 'wait',
} as const;

/** Cooking action `type` strings (semantic layer; engine derives effects and default interactions). */
export const RECIPE_ACTION = {
  cut: 'cut',
  crack: 'crack',
  transfer: 'transfer',
  mix: 'mix',
  measure: 'measure',
  heat: 'heat',
  melt: 'melt',
  cook: 'cook',
  fold: 'fold',
  squeeze: 'squeeze',
} as const;

/** Ingredient preparation / doneness states in recipe JSON. */
export const INGREDIENT_STATE = {
  whole: 'whole',
  chopped: 'chopped',
  diced: 'diced',
  sliced: 'sliced',
  cracked: 'cracked',
  cooked: 'cooked',
  melted: 'melted',
  folded: 'folded',
  liquid: 'liquid',
  mixed: 'mixed',
} as const;

/** Step `effects[]` entry `op` values in recipe JSON. */
export const RECIPE_EFFECT_OP = {
  move: 'move',
  change: 'change',
  merge: 'merge',
} as const;

/** Property names on step `effects[]` entries in recipe JSON. */
export const RECIPE_EFFECT = {
  op: 'op',
  object: 'object',
  container: 'container',
  values: 'values',
  objects: 'objects',
  output: 'output',
} as const;

/** Object `kind` values; used in recipe JSON and typing. */
export const OBJECT_KIND = {
  ingredient: 'ingredient',
  container: 'container',
  tool: 'tool',
} as const;

const ingredientStateSchema = picklistFrom(INGREDIENT_STATE);
const cutTechniqueSchema = picklistFrom(CUT_TECHNIQUE);
const cutSizeSchema = picklistFrom(CUT_SIZE);
const objectKindSchema = picklistFrom(OBJECT_KIND);

const amountSchema = v.object({
  value: v.number(),
  unit: v.string(),
});

const contentAreaSchema = v.object({
  x: v.number(),
  y: v.number(),
  width: v.number(),
  height: v.number(),
  shape: v.string(),
});

const actionResultSchema = v.object({
  label: v.string(),
  form: v.optional(v.string()),
  state: v.optional(ingredientStateSchema),
  color: v.optional(v.string()),
});

const mixOutputSchema = v.object({
  id: v.string(),
  label: v.string(),
  kind: objectKindSchema,
  form: v.optional(v.string()),
  state: v.optional(ingredientStateSchema),
  color: v.optional(v.string()),
  svg: v.string(),
});

export const recipeObjectSchema = v.object({
  id: v.string(),
  label: v.string(),
  kind: objectKindSchema,
  svg: v.string(),
  form: v.optional(v.string()),
  state: v.optional(ingredientStateSchema),
  amount: v.optional(amountSchema),
  color: v.optional(v.string()),
  contentArea: v.optional(contentAreaSchema),
  location: v.optional(v.string()),
  properties: v.optional(v.record(v.string(), v.union([v.number(), v.string()]))),
});

export const interactionSchema = v.variant('type', [
  v.object({
    type: v.literal(RECIPE_INTERACTION.tap),
    subject: v.string(),
    target: v.optional(v.string()),
    count: v.optional(v.number(), 1),
  }),
  v.object({
    type: v.literal(RECIPE_INTERACTION.swipe),
    subject: v.string(),
    target: v.optional(v.string()),
    count: v.optional(v.number(), 5),
  }),
  v.object({
    type: v.literal(RECIPE_INTERACTION.drag),
    source: v.string(),
    target: v.string(),
  }),
  v.object({
    type: v.literal(RECIPE_INTERACTION.stir),
    source: v.string(),
    target: v.string(),
    count: v.optional(v.number(), 1),
  }),
  v.object({
    type: v.literal(RECIPE_INTERACTION.value),
    subject: v.string(),
    min: v.number(),
    max: v.number(),
    step: v.number(),
    target: v.number(),
    unit: v.string(),
    labels: v.optional(v.array(v.string())),
  }),
  v.object({
    type: v.literal(RECIPE_INTERACTION.wait),
    subject: v.string(),
    seconds: v.optional(v.number(), 1),
  }),
]);

export const effectSchema = v.variant('op', [
  v.object({
    op: v.literal(RECIPE_EFFECT_OP.move),
    object: v.string(),
    container: v.string(),
  }),
  v.object({
    op: v.literal(RECIPE_EFFECT_OP.change),
    object: v.string(),
    values: v.record(v.string(), v.unknown()),
  }),
  v.object({
    op: v.literal(RECIPE_EFFECT_OP.merge),
    objects: v.pipe(v.array(v.string()), v.minLength(1)),
    output: recipeObjectSchema,
  }),
]);

export const actionSchema = v.variant('type', [
  v.object({
    type: v.literal(RECIPE_ACTION.cut),
    technique: v.optional(cutTechniqueSchema),
    source: v.string(),
    tool: v.optional(v.string()),
    surface: v.optional(v.string()),
    target: v.optional(v.string()),
    size: v.optional(cutSizeSchema),
  }),
  v.object({
    type: v.literal(RECIPE_ACTION.crack),
    source: v.string(),
    target: v.string(),
    result: actionResultSchema,
  }),
  v.object({
    type: v.literal(RECIPE_ACTION.transfer),
    source: v.string(),
    target: v.string(),
  }),
  v.object({
    type: v.literal(RECIPE_ACTION.mix),
    tool: v.string(),
    target: v.string(),
    sources: v.pipe(v.array(v.string()), v.minLength(1)),
    output: mixOutputSchema,
    stirCount: v.optional(v.number()),
  }),
  v.object({
    type: v.literal(RECIPE_ACTION.measure),
    source: v.string(),
    amount: v.number(),
    min: v.number(),
    max: v.number(),
    step: v.number(),
    unit: v.string(),
    labels: v.optional(v.array(v.string())),
  }),
  v.object({
    type: v.literal(RECIPE_ACTION.heat),
    subject: v.string(),
    target: v.number(),
    min: v.number(),
    max: v.number(),
    step: v.number(),
    unit: v.optional(v.string()),
    labels: v.optional(v.array(v.string())),
  }),
  v.object({
    type: v.literal(RECIPE_ACTION.melt),
    source: v.string(),
    minutes: v.number(),
    result: actionResultSchema,
  }),
  v.object({
    type: v.literal(RECIPE_ACTION.cook),
    source: v.string(),
    minutes: v.number(),
    result: actionResultSchema,
  }),
  v.object({
    type: v.literal(RECIPE_ACTION.fold),
    source: v.string(),
    target: v.optional(v.string()),
    result: actionResultSchema,
  }),
  v.object({
    type: v.literal(RECIPE_ACTION.squeeze),
    source: v.string(),
    target: v.string(),
    tapCount: v.optional(v.number()),
    result: actionResultSchema,
  }),
]);

export const recipeStepSchema = v.object({
  id: v.optional(v.string()),
  label: v.string(),
  hint: v.string(),
  action: actionSchema,
  interaction: v.optional(interactionSchema),
});

export const recipeFileSchema = v.object({
  title: v.string(),
  objects: v.pipe(v.array(recipeObjectSchema), v.minLength(1)),
  steps: v.pipe(v.array(recipeStepSchema), v.minLength(1)),
  schemaVersion: v.optional(v.number()),
});

export type RecipeObject = v.InferOutput<typeof recipeObjectSchema>;
export type RecipeInteraction = v.InferOutput<typeof interactionSchema>;
export type RecipeEffect = v.InferOutput<typeof effectSchema>;
export type RecipeAction = v.InferOutput<typeof actionSchema>;
export type RecipeStep = v.InferOutput<typeof recipeStepSchema>;
/** Parsed recipe JSON (same shape as on disk). */
export type Recipe = v.InferOutput<typeof recipeFileSchema>;

export type TapInteraction = Extract<RecipeInteraction, { type: typeof RECIPE_INTERACTION.tap }>;
export type SwipeInteraction = Extract<RecipeInteraction, { type: typeof RECIPE_INTERACTION.swipe }>;
export type DragInteraction = Extract<RecipeInteraction, { type: typeof RECIPE_INTERACTION.drag }>;
export type StirInteraction = Extract<RecipeInteraction, { type: typeof RECIPE_INTERACTION.stir }>;
export type ValueInteraction = Extract<RecipeInteraction, { type: typeof RECIPE_INTERACTION.value }>;
export type WaitInteraction = Extract<RecipeInteraction, { type: typeof RECIPE_INTERACTION.wait }>;

export type ObjectKind = RecipeObject['kind'];
export type RecipeInteractionType = RecipeInteraction['type'];
export type RecipeEffectOp = RecipeEffect['op'];
export type IngredientState = NonNullable<RecipeObject['state']>;

export type { CutSize, CutTechnique, IngredientForm } from './recipeConstants.ts';
export {
  ACTION_DEFAULTS,
  CUT_SIZE,
  CUT_SWIPE_COUNT_BY_SIZE,
  CUT_TECHNIQUE,
  INGREDIENT_FORM,
  REAL_TO_GAME_TIME,
} from './recipeConstants.ts';

/** One recipe step after compile, with derived effects and world snapshots. */
export type CompiledRecipeStep = RecipeStep & {
  interaction: RecipeInteraction;
  effects: RecipeEffect[];
  before: RecipeObject[];
  after: RecipeObject[];
};

/** Output of compileRecipe; held in App state and passed to gameplay session logic. */
export type RecipeProgram = {
  recipe: Recipe;
  steps: CompiledRecipeStep[];
  finalWorld: RecipeObject[];
};

/** Runtime step index and in-step progress; App state and gameplay transitions. */
export type GameplaySession = {
  index: number;
  count: number;
  value: number;
  progress: number;
};

/** Load/compile error message; returned when compileRecipe fails. */
export type Failure = { message: string };

/** Discriminated result from compileRecipe in recipeCompiler.ts. */
export type CompileResult = { ok: true; program: RecipeProgram } | { ok: false; failure: Failure };

export function parseRecipeFile(candidate: unknown): v.SafeParseResult<typeof recipeFileSchema> {
  return v.safeParse(recipeFileSchema, candidate);
}

export function recipeValidationMessage(issues: v.BaseIssue<unknown>[]): string {
  if (issues.length === 0) return 'Invalid recipe';
  return v.summarize(issues as [v.BaseIssue<unknown>, ...v.BaseIssue<unknown>[]]);
}
