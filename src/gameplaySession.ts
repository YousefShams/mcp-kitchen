import { RECIPE_INTERACTION, type GameplaySession, type RecipeInteraction, type RecipeProgram } from './shared/types.ts';

/**
 * Gameplay session: runtime progress through a compiled program. The world shown on
 * each step comes from precomputed step snapshots, not from re-running effects here.
 */

const NUMERIC_TOLERANCE = 1e-6;

/** Creates a new gameplay session at step zero. */
export function createGameplaySession(): GameplaySession {
  return { index: 0, count: 0, value: 0, progress: 0 };
}

/** The compiled step for the current index, or null after the last step. */
export const currentCompiledStep = (program: RecipeProgram, gameplaySession: GameplaySession) =>
  program.steps[gameplaySession.index] ?? null;

/** The interaction the player must satisfy on the current step. */
export const currentInteraction = (program: RecipeProgram, gameplaySession: GameplaySession): RecipeInteraction | null =>
  currentCompiledStep(program, gameplaySession)?.interaction ?? null;

/** True when every step has been completed. */
export const isComplete = (program: RecipeProgram, gameplaySession: GameplaySession): boolean =>
  gameplaySession.index >= program.steps.length;

/** Objects to display before the current step's effects run. */
export const currentWorld = (program: RecipeProgram, gameplaySession: GameplaySession) =>
  currentCompiledStep(program, gameplaySession)?.before ?? program.finalWorld;

/** Value steps start at their minimum; other steps ignore `gameplaySession.value`. */
function startValue(interaction: RecipeInteraction | null): number {
  return interaction?.type === RECIPE_INTERACTION.value ? interaction.min : 0;
}

/** True when `value` sits on a legal slider step. */
function isOnStep(value: number, min: number, step: number): boolean {
  const steps = (value - min) / step;
  return Math.abs(steps - Math.round(steps)) < NUMERIC_TOLERANCE;
}

/** True when the slider matches the step's target within floating-point tolerance. */
function isAtTarget(value: number, target: number): boolean {
  return Math.abs(value - target) < NUMERIC_TOLERANCE;
}

/** Moves to the next step and resets per-step counters. */
function advance(program: RecipeProgram, gameplaySession: GameplaySession): GameplaySession {
  const index = gameplaySession.index + 1;
  const nextInteraction = program.steps[index]?.interaction ?? null;
  return {
    index,
    count: 0,
    progress: 0,
    value: startValue(nextInteraction),
  };
}

/** Increments tap/stir count and advances when the required count is reached. */
function countRepeat(program: RecipeProgram, gameplaySession: GameplaySession, required: number): GameplaySession {
  const count = gameplaySession.count + 1;
  const next = { ...gameplaySession, count };
  return count >= required ? advance(program, next) : next;
}

/** Applies one Perform press for the current step's interaction type. */
export function perform(program: RecipeProgram, gameplaySession: GameplaySession): GameplaySession {
  if (isComplete(program, gameplaySession)) return gameplaySession;
  const interaction = currentInteraction(program, gameplaySession);
  if (!interaction) return advance(program, gameplaySession);

  switch (interaction.type) {
    case RECIPE_INTERACTION.tap:
    case RECIPE_INTERACTION.swipe:
      return countRepeat(program, gameplaySession, interaction.count);
    case RECIPE_INTERACTION.stir:
      return countRepeat(program, gameplaySession, interaction.count);
    case RECIPE_INTERACTION.drag:
      return advance(program, gameplaySession);
    case RECIPE_INTERACTION.value:
      return isAtTarget(gameplaySession.value, interaction.target)
        ? advance(program, gameplaySession)
        : gameplaySession;
    case RECIPE_INTERACTION.wait:
      return advance(program, gameplaySession);
    default:
      return gameplaySession;
  }
}

/** Updates the slider on value steps; ignores invalid or out-of-range values. */
export function setSliderValue(
  program: RecipeProgram,
  gameplaySession: GameplaySession,
  value: number,
): GameplaySession {
  const interaction = currentInteraction(program, gameplaySession);
  if (interaction?.type !== RECIPE_INTERACTION.value) return gameplaySession;
  if (value < interaction.min || value > interaction.max || !isOnStep(value, interaction.min, interaction.step)) {
    return gameplaySession;
  }
  return { ...gameplaySession, value };
}
