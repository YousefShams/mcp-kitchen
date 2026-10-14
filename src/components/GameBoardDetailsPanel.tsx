import * as GameplaySession from '../gameplaySession.ts';
import { RECIPE_INTERACTION, type GameplaySession as GameplaySessionState, type RecipeInteraction, type RecipeProgram } from '../shared/types.ts';
import { GameBoardStepVisualChange } from './GameBoardStepVisualChange.tsx';
import { ValueSlider, isValueInteraction } from './ValueSlider.tsx';

const NUMERIC_TOLERANCE = 1e-6;

function isAtTarget(value: number, target: number): boolean {
  return Math.abs(value - target) < NUMERIC_TOLERANCE;
}

function performHint(interaction: RecipeInteraction, gameplaySession: GameplaySessionState): string {
  switch (interaction.type) {
    case RECIPE_INTERACTION.tap:
    case RECIPE_INTERACTION.swipe:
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

type GameBoardDetailsPanelProps = {
  program: RecipeProgram;
  gameplaySession: GameplaySessionState;
  onPerform: () => void;
  onSliderChange: (value: number) => void;
};

/** Right side of the board: speech bubble, step visual change, progress pill, control, and Perform. */
export function GameBoardDetailsPanel({
  program,
  gameplaySession,
  onPerform,
  onSliderChange,
}: GameBoardDetailsPanelProps) {
  const compiledStep = GameplaySession.currentCompiledStep(program, gameplaySession);
  const interaction = GameplaySession.currentInteraction(program, gameplaySession);

  if (!compiledStep || !interaction) {
    return (
      <section className="step-detail">
        <p className="step-done">All steps are done.</p>
      </section>
    );
  }

  return (
    <section className="step-detail">
      <p className="step-number">Step {gameplaySession.index + 1} of {program.steps.length}</p>
      <div className="step-bubble">
        <h3>{compiledStep.label}</h3>
        <p>{compiledStep.hint}</p>
      </div>
      <GameBoardStepVisualChange step={compiledStep} />
      <p className="step-pill">{performHint(interaction, gameplaySession)}</p>
      {isValueInteraction(interaction) && (
        <ValueSlider interaction={interaction} value={gameplaySession.value} onChange={onSliderChange} />
      )}
      <button type="button" className="perform-button" onClick={onPerform}>
        Perform
      </button>
    </section>
  );
}
