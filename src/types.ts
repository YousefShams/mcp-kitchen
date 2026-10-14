import { z } from 'zod';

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

/** Object `icon.kind` values; emoji or inline SVG markup. */
export const OBJECT_ICON_KIND = {
  emoji: 'emoji',
  svg: 'svg',
} as const;

/** Size limits keep LLM-generated recipes small. They are also published in the tool's JSON Schema. */
export const RECIPE_LIMITS = {
  titleMax: 80,
  textMax: 200,
  labelMax: 60,
  objectsMax: 40,
  stepsMax: 60,
  svgMax: 20000,
  emojiMax: 32,
} as const;

const objectKindSchema = z.enum([
  OBJECT_KIND.ingredient,
  OBJECT_KIND.container,
  OBJECT_KIND.tool,
]);

const amountSchema = z.object({
  value: z.number(),
  unit: z.string(),
});

const contentAreaSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  shape: z.string(),
});

const svgIconValueSchema = z
  .string()
  .max(RECIPE_LIMITS.svgMax)
  .regex(/^\s*<svg[\s>]/i, 'icon.value must be an inline <svg> element when kind is svg');

const emojiIconValueSchema = z
  .string()
  .min(1)
  .max(RECIPE_LIMITS.emojiMax)
  .refine(value => !/^\s*</.test(value), 'icon.value must be an emoji, not markup, when kind is emoji');

export const recipeObjectIconSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal(OBJECT_ICON_KIND.emoji),
    value: emojiIconValueSchema,
  }),
  z.object({
    kind: z.literal(OBJECT_ICON_KIND.svg),
    value: svgIconValueSchema,
  }),
]);

export const recipeObjectSchema = z
  .object({
    id: z.string().min(1).max(RECIPE_LIMITS.labelMax),
    label: z.string().min(1).max(RECIPE_LIMITS.labelMax),
    kind: objectKindSchema,
    icon: recipeObjectIconSchema,
    form: z.string().optional(),
    amount: amountSchema.optional(),
    color: z.string().optional(),
    contentArea: contentAreaSchema.optional(),
    location: z.string().optional(),
    properties: z.record(z.string(), z.union([z.number(), z.string()])).optional(),
  })
  .superRefine((object, context) => {
    // Emoji tends to show the food a container holds, or a related item, so containers and tools always get an SVG.
    if (object.kind !== OBJECT_KIND.ingredient && object.icon.kind !== OBJECT_ICON_KIND.svg) {
      context.addIssue({
        code: 'custom',
        path: ['icon', 'kind'],
        message: `${object.kind} objects must use an svg icon, not emoji`,
      });
    }
  });

export const interactionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal(RECIPE_INTERACTION.tap),
    subject: z.string(),
    target: z.string().optional(),
    count: z.number().int().min(1).default(1),
  }),
  z.object({
    type: z.literal(RECIPE_INTERACTION.drag),
    source: z.string(),
    target: z.string(),
  }),
  z.object({
    type: z.literal(RECIPE_INTERACTION.stir),
    source: z.string(),
    target: z.string(),
    count: z.number().int().min(1).default(1),
  }),
  z.object({
    type: z.literal(RECIPE_INTERACTION.value),
    subject: z.string(),
    min: z.number(),
    max: z.number(),
    step: z.number().positive(),
    target: z.number(),
    unit: z.string(),
    labels: z.array(z.string()).optional(),
  }),
  z.object({
    type: z.literal(RECIPE_INTERACTION.wait),
    subject: z.string(),
    seconds: z.number().min(0).default(1),
  }),
]);

export const effectSchema = z.discriminatedUnion('op', [
  z.object({
    op: z.literal(RECIPE_EFFECT_OP.move),
    object: z.string(),
    container: z.string(),
  }),
  z.object({
    op: z.literal(RECIPE_EFFECT_OP.change),
    object: z.string(),
    values: z.record(z.string(), z.unknown()),
  }),
  z.object({
    op: z.literal(RECIPE_EFFECT_OP.merge),
    objects: z.array(z.string()).min(1),
    output: recipeObjectSchema,
  }),
]);

export const recipeStepSchema = z.object({
  label: z.string().min(1).max(RECIPE_LIMITS.labelMax),
  hint: z.string().max(RECIPE_LIMITS.textMax),
  interaction: interactionSchema,
  effects: z.array(effectSchema),
});

/** The recipe JSON the model generates. This is the tool's input schema. */
export const recipeFileSchema = z.object({
  title: z.string().min(1).max(RECIPE_LIMITS.titleMax),
  objects: z.array(recipeObjectSchema).min(1).max(RECIPE_LIMITS.objectsMax),
  steps: z.array(recipeStepSchema).min(1).max(RECIPE_LIMITS.stepsMax),
});

/** A recipe as stored: the recipe plus the id and creation time assigned on save. */
export const savedRecipeSchema = z.object({
  id: z.string().min(1),
  createdAt: z.iso.datetime(),
  recipe: recipeFileSchema,
});

/** Payload of `list-recipes`, and of `create-recipe` (which also names the new recipe's id). */
export const recipeListResultSchema = z.object({
  recipes: z.array(savedRecipeSchema),
  savedRecipeId: z.string().optional(),
});

export type RecipeObjectIcon = z.infer<typeof recipeObjectIconSchema>;
export type RecipeObject = z.infer<typeof recipeObjectSchema>;
export type RecipeInteraction = z.infer<typeof interactionSchema>;
export type RecipeEffect = z.infer<typeof effectSchema>;
export type RecipeStep = z.infer<typeof recipeStepSchema>;
/** Parsed recipe JSON (same shape as on disk). */
export type Recipe = z.infer<typeof recipeFileSchema>;
export type SavedRecipe = z.infer<typeof savedRecipeSchema>;
export type RecipeListResult = z.infer<typeof recipeListResultSchema>;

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

/** Output of compileRecipe; derived from a saved recipe, never stored. */
export type RecipeProgram = {
  recipe: Recipe;
  steps: CompiledRecipeStep[];
  finalWorld: RecipeObject[];
};

/** Runtime step index and in-step progress; UI state and gameplay transitions. */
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

export function parseRecipeFile(candidate: unknown) {
  return recipeFileSchema.safeParse(candidate);
}

/** Turns zod issues into one readable line for the model or the error banner. */
export function recipeValidationMessage(error: z.ZodError): string {
  const parts = error.issues.slice(0, 3).map(issue => {
    const path = issue.path.map(String).join('.');
    return path ? `${path}: ${issue.message}` : issue.message;
  });
  return parts.length > 0 ? parts.join('; ') : 'Invalid recipe';
}
