import * as v from 'valibot';

/** Interaction `type` strings in recipe JSON; used in compiler, gameplay, and UI. */
export const RECIPE_INTERACTION = {
  tap: 'tap',
  drag: 'drag',
  stir: 'stir',
  value: 'value',
  wait: 'wait',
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

export type RecipeObject = v.InferOutput<typeof recipeObjectSchema>;
export type RecipeInteraction = v.InferOutput<typeof interactionSchema>;
export type RecipeEffect = v.InferOutput<typeof effectSchema>;
export type RecipeStep = v.InferOutput<typeof recipeStepSchema>;
/** Parsed recipe JSON (same shape as on disk). */
export type Recipe = v.InferOutput<typeof recipeFileSchema>;

export type TapInteraction = Extract<RecipeInteraction, { type: typeof RECIPE_INTERACTION.tap }>;
export type DragInteraction = Extract<RecipeInteraction, { type: typeof RECIPE_INTERACTION.drag }>;
export type StirInteraction = Extract<RecipeInteraction, { type: typeof RECIPE_INTERACTION.stir }>;
export type ValueInteraction = Extract<RecipeInteraction, { type: typeof RECIPE_INTERACTION.value }>;
export type WaitInteraction = Extract<RecipeInteraction, { type: typeof RECIPE_INTERACTION.wait }>;

export type ObjectKind = RecipeObject['kind'];
export type RecipeInteractionType = RecipeInteraction['type'];
export type RecipeEffectOp = RecipeEffect['op'];

/** One recipe step after compile, with worlds before and after effects are applied. */
export type CompiledRecipeStep = RecipeStep & {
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

const objectKindSchema = v.picklist([
  OBJECT_KIND.ingredient,
  OBJECT_KIND.container,
  OBJECT_KIND.tool,
]);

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

export const recipeObjectSchema = v.object({
  id: v.string(),
  label: v.string(),
  kind: objectKindSchema,
  svg: v.string(),
  form: v.optional(v.string()),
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

export const recipeStepSchema = v.object({
  label: v.string(),
  hint: v.string(),
  interaction: interactionSchema,
  effects: v.array(effectSchema),
});

export const recipeFileSchema = v.object({
  title: v.string(),
  objects: v.pipe(v.array(recipeObjectSchema), v.minLength(1)),
  steps: v.pipe(v.array(recipeStepSchema), v.minLength(1)),
});

export function parseRecipeFile(candidate: unknown): v.SafeParseResult<typeof recipeFileSchema> {
  return v.safeParse(recipeFileSchema, candidate);
}

export function recipeValidationMessage(issues: v.BaseIssue<unknown>[]): string {
  if (issues.length === 0) return 'Invalid recipe';
  return v.summarize(issues as [v.BaseIssue<unknown>, ...v.BaseIssue<unknown>[]]);
}
