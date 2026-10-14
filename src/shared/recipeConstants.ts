/** Engine tuning for recipe planning. Recipe vocabulary (CUT_TECHNIQUE, CUT_SIZE, INGREDIENT_FORM) lives in types.ts. */
import { CUT_SIZE, CUT_TECHNIQUE, type CutTechnique } from './types.ts';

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
  /** Opacity of liquids left in a container after cooking (0 to 1). */
  cookLiquidOpacity: 0.5,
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
