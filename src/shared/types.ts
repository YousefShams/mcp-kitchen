import * as v from 'valibot';
import { KITCHEN_ITEMS } from './kitchenItemCatalog.ts';
import type { KitchenFill, KitchenItemId } from './kitchenItems.ts';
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
  liquid: 'liquid',
  mixed: 'mixed',
} as const;

/** Step `effects[]` entry `op` values in recipe JSON. */
export const RECIPE_EFFECT_OP = {
  move: 'move',
  change: 'change',
  merge: 'merge',
  remove: 'remove',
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

/** Runtime object kinds. The compiler sets `kind` from which list the object came from in recipe JSON. */
export const OBJECT_KIND = {
  ingredient: 'ingredient',
  tool: 'tool',
} as const;

/** Cut technique on a `cut` action; drives the cut state and tap or swipe interaction. */
export const CUT_TECHNIQUE = {
  dice: 'dice',
  chop: 'chop',
  slice: 'slice',
} as const;

/** Cut size on a `cut` action; drives swipe count. */
export const CUT_SIZE = {
  small: 'small',
  medium: 'medium',
  large: 'large',
} as const;

/** Physical / presentation form on `RecipeObject.form` (not the same as `state`). */
export const INGREDIENT_FORM = {
  solid: 'solid',
  liquid: 'liquid',
  pieces: 'pieces',
  disc: 'disc',
  powder: 'powder',
} as const;

export type CutTechnique = (typeof CUT_TECHNIQUE)[keyof typeof CUT_TECHNIQUE];
export type CutSize = (typeof CUT_SIZE)[keyof typeof CUT_SIZE];
export type IngredientForm = (typeof INGREDIENT_FORM)[keyof typeof INGREDIENT_FORM];

const ingredientStateSchema = picklistFrom(INGREDIENT_STATE);
const cutTechniqueSchema = picklistFrom(CUT_TECHNIQUE);
const cutSizeSchema = picklistFrom(CUT_SIZE);
const objectKindSchema = picklistFrom(OBJECT_KIND);
/** Tool ids in recipe JSON must be kitchen item ids. */
const kitchenItemIdSchema = v.picklist(KITCHEN_ITEMS.map(item => item.id) as [KitchenItemId, ...KitchenItemId[]]);
const ingredientFormSchema = picklistFrom(INGREDIENT_FORM);
const ingredientEmojiSchema = v.pipe(v.string(), v.emoji());

/** Ingredient and mix colors: `#rrggbb`. */
export const hexColorSchema = v.pipe(
  v.string(),
  v.regex(/^#[0-9a-fA-F]{6}$/, 'color must be a hex value like #e8b84a'),
);

const amountSchema = v.object({
  value: v.number(),
  unit: v.string(),
});

const actionResultSchema = v.object({
  label: v.string(),
  form: v.optional(ingredientFormSchema),
  state: v.optional(ingredientStateSchema),
  emoji: v.optional(ingredientEmojiSchema),
  color: v.optional(hexColorSchema),
});

/** A mix always produces a new object, so its form and color are required: liquids draw in a pitcher, powder as a colored pile, everything else draws its emoji. */
const mixOutputSchema = v.object({
  id: v.string(),
  label: v.string(),
  form: ingredientFormSchema,
  state: v.optional(ingredientStateSchema),
  color: hexColorSchema,
  emoji: ingredientEmojiSchema,
});

/** Validates `merge` effect `output` from the action planner (not full recipe-file or world shape). */
const mergeEffectOutputSchema = v.object({
  id: v.string(),
  label: v.string(),
  kind: objectKindSchema,
  emoji: v.optional(ingredientEmojiSchema),
  assetId: v.optional(kitchenItemIdSchema),
  form: v.optional(ingredientFormSchema),
  state: v.optional(ingredientStateSchema),
  amount: v.optional(amountSchema),
  color: v.optional(hexColorSchema),
  properties: v.optional(v.record(v.string(), v.union([v.number(), v.string()]))),
  location: v.optional(v.string()),
  opacity: v.optional(v.number()),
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
    output: mergeEffectOutputSchema,
  }),
  v.object({
    op: v.literal(RECIPE_EFFECT_OP.remove),
    object: v.string(),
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
  // What the player should know about this step, shown in the speech bubble. The short in-game
  // instruction (the hint) is composed from the action at compile time.
  description: v.string(),
  action: actionSchema,
  interaction: v.optional(interactionSchema),
});

/** An ingredient as written in recipe JSON. `kind` is set by the compiler. */
export const recipeIngredientSchema = v.object({
  id: v.string(),
  label: v.string(),
  emoji: ingredientEmojiSchema,
  color: hexColorSchema,
  form: v.optional(ingredientFormSchema),
  state: v.optional(ingredientStateSchema),
  amount: amountSchema,
  properties: v.optional(v.record(v.string(), v.union([v.number(), v.string()]))),
});

/**
 * A tool as written in recipe JSON. `id` is unique within the recipe, so two bowls can be `bowl1` and `bowl2`.
 * `assetId` is the kitchen item whose label and SVG the tool uses.
 */
export const recipeToolSchema = v.object({
  id: v.string(),
  assetId: kitchenItemIdSchema,
});

export const recipeFileSchema = v.object({
  title: v.string(),
  ingredients: v.pipe(v.array(recipeIngredientSchema), v.minLength(1)),
  tools: v.array(recipeToolSchema),
  steps: v.pipe(v.array(recipeStepSchema), v.minLength(1)),
  schemaVersion: v.optional(v.number()),
});

export type RecipeIngredient = v.InferOutput<typeof recipeIngredientSchema>;
export type RecipeTool = v.InferOutput<typeof recipeToolSchema>;

export type ObjectKind = (typeof OBJECT_KIND)[keyof typeof OBJECT_KIND];
export type IngredientState = (typeof INGREDIENT_STATE)[keyof typeof INGREDIENT_STATE];

/** Counter object after compile. Not the same as recipe JSON: includes `kind`, runtime fields, and tool presentation. */
export type RecipeObject = {
  id: string;
  label: string;
  kind: ObjectKind;
  emoji?: string;
  assetId?: KitchenItemId;
  form?: IngredientForm;
  state?: IngredientState;
  amount?: { value: number; unit: string };
  color?: string;
  /** From recipe JSON and/or `change` effects (for example heat). */
  properties?: Record<string, number | string>;
  /** Set by move/merge during compile simulation; not authored on ingredients in JSON. */
  location?: string;
  /** Set by effects such as cook; liquids in a container may draw faded. Missing means fully opaque. */
  opacity?: number;
  /** Compile-time bowl/pan artwork; tools only. */
  fill?: KitchenFill;
  /** Names of ingredients inside a tool; tools only. */
  insideLabels?: string[];
};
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

export type RecipeInteractionType = RecipeInteraction['type'];
export type RecipeEffectOp = RecipeEffect['op'];

/** One recipe step after compile, with derived effects and world snapshots. */
export type CompiledRecipeStep = RecipeStep & {
  /** The in-game instruction, composed from the action at compile time (see `stepHint.ts`). */
  hint: string;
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

/** A recipe as stored: the recipe plus the id and creation time assigned on save. */
export const savedRecipeSchema = v.object({
  id: v.pipe(v.string(), v.minLength(1)),
  createdAt: v.pipe(v.string(), v.isoTimestamp()),
  recipe: recipeFileSchema,
});

/** Payload of `list-recipes`, and of `create-recipe` (which also names the new recipe's id). */
export const recipeListResultSchema = v.object({
  recipes: v.array(savedRecipeSchema),
  savedRecipeId: v.optional(v.string()),
});

export type SavedRecipe = v.InferOutput<typeof savedRecipeSchema>;
export type RecipeListResult = v.InferOutput<typeof recipeListResultSchema>;

export function parseRecipeListResult(candidate: unknown): RecipeListResult {
  const parsed = v.safeParse(recipeListResultSchema, candidate);
  if (!parsed.success) {
    throw new Error(recipeValidationMessage(parsed.issues));
  }
  return parsed.output;
}
