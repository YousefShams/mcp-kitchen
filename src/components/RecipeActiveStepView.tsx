import { useMemo } from 'react';
import * as GameplaySession from '../gameplaySession.ts';
import { RECIPE_INTERACTION, type GameplaySession as GameplaySessionState, type RecipeInteraction, type RecipeProgram } from '../types.ts';
import { RecipeItemsGrid } from './RecipeItemsGrid.tsx';
import { ValueSlider, isValueInteraction } from './ValueSlider.tsx';

const NUMERIC_TOLERANCE = 1e-6;

type RecipeActiveStepViewProps = {
  program: RecipeProgram;
  gameplaySession: GameplaySessionState;
  onPerform: () => void;
  onSliderChange: (value: number) => void;
};

function actorIdOf(interaction: RecipeInteraction): string {
  if (interaction.type === RECIPE_INTERACTION.drag || interaction.type === RECIPE_INTERACTION.stir) {
    return interaction.source;
  }
  return interaction.subject;
}

function targetIdOf(interaction: RecipeInteraction): string | undefined {
  switch (interaction.type) {
    case RECIPE_INTERACTION.tap:
    case RECIPE_INTERACTION.drag:
    case RECIPE_INTERACTION.stir:
      return interaction.target;
    default:
      return undefined;
  }
}

function isAtTarget(value: number, target: number): boolean {
  return Math.abs(value - target) < NUMERIC_TOLERANCE;
}

function performHint(interaction: RecipeInteraction, gameplaySession: GameplaySessionState): string {
  switch (interaction.type) {
    case RECIPE_INTERACTION.tap:
    case RECIPE_INTERACTION.stir:
      return `${gameplaySession.count} / ${interaction.count}`;
    case RECIPE_INTERACTION.drag:
      return 'Ready';
    case RECIPE_INTERACTION.value:
      return isAtTarget(gameplaySession.value, interaction.target) ? 'Ready' : 'Set the value, then perform';
    case RECIPE_INTERACTION.wait:
      return `${interaction.seconds}s`;
    default:
      return '';
  }
}

function highlightedIdsFor(interaction: RecipeInteraction): ReadonlySet<string> {
  const ids = new Set<string>([actorIdOf(interaction)]);
  const target = targetIdOf(interaction);
  if (target) ids.add(target);
  if (interaction.type === RECIPE_INTERACTION.value || interaction.type === RECIPE_INTERACTION.wait) {
    ids.add(interaction.subject);
  }
  return ids;
}

export function RecipeActiveStepView({
  program,
  gameplaySession,
  onPerform,
  onSliderChange,
}: RecipeActiveStepViewProps) {
  const interaction = GameplaySession.currentInteraction(program, gameplaySession);
  const world = GameplaySession.currentWorld(program, gameplaySession);
  const compiledStep = program.steps[gameplaySession.index];
  const highlightedIds = useMemo(
    () => (interaction ? highlightedIdsFor(interaction) : undefined),
    [interaction],
  );

  return (
    <>
      <p className="step-meta">Step {gameplaySession.index + 1} of {program.steps.length}</p>
      <h2>{compiledStep?.label}</h2>
      <p className="hint">{compiledStep?.hint}</p>
      {interaction && <p className="progress">{performHint(interaction, gameplaySession)}</p>}

      {interaction && isValueInteraction(interaction) && (
        <ValueSlider interaction={interaction} value={gameplaySession.value} onChange={onSliderChange} />
      )}

      <RecipeItemsGrid items={world} highlightedIds={highlightedIds} />

      <button type="button" className="primary" onClick={onPerform}>
        Perform
      </button>
    </>
  );
}
