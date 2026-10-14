/** Shared recipe vocabulary and engine tuning. Import from here instead of string literals. */

export const CUT_TECHNIQUE = {
  dice: 'dice',
  chop: 'chop',
  slice: 'slice',
} as const;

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
  folded: 'folded',
  disc: 'disc',
} as const;

/** Maps recipe `minutes` (real-world) to in-game wait seconds at plan time. */
export const REAL_TO_GAME_TIME = {
  gameSecondsPerMinute: 24,
  minGameSeconds: 2,
  maxGameSeconds: 120,
  defaultMinutes: 1,
} as const;

/** Default interaction counts when actions omit overrides. */
export const ACTION_DEFAULTS = {
  crackTapCount: 2,
  mixStirCount: 3,
  squeezeTapCount: 3,
  cutTapCountChop: 4,
  cutTapCountOther: 3,
} as const;

export const CUT_SWIPE_COUNT_BY_SIZE: Record<(typeof CUT_SIZE)[keyof typeof CUT_SIZE], number> = {
  [CUT_SIZE.small]: 5,
  [CUT_SIZE.medium]: 4,
  [CUT_SIZE.large]: 3,
};

/** Cut techniques that default to swipe (not tap) interaction. */
export const CUT_TECHNIQUES_USING_SWIPE: ReadonlySet<CutTechnique> = new Set([
  CUT_TECHNIQUE.dice,
  CUT_TECHNIQUE.slice,
]);

export type CutTechnique = (typeof CUT_TECHNIQUE)[keyof typeof CUT_TECHNIQUE];
export type CutSize = (typeof CUT_SIZE)[keyof typeof CUT_SIZE];
export type IngredientForm = (typeof INGREDIENT_FORM)[keyof typeof INGREDIENT_FORM];
