import * as GameplaySession from '../gameplaySession.ts';
import {
  type GameplaySession as GameplaySessionState,
  type RecipeProgram,
} from '../shared/types.ts';
import { GameBoardDetailsHint, stepDescriptionForDisplay } from './GameBoardDetailsHint.tsx';
import { GameBoardStepVisualChange } from './GameBoardStepVisualChange.tsx';
import { ValueSlider, isValueInteraction } from './ValueSlider.tsx';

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
        <p>{stepDescriptionForDisplay(compiledStep)}</p>
      </div>
      <GameBoardStepVisualChange step={compiledStep} />
      <GameBoardDetailsHint
        hint={compiledStep.hint}
        interaction={interaction}
        currentCount={gameplaySession.count}
      />
      {isValueInteraction(interaction) && (
        <ValueSlider interaction={interaction} value={gameplaySession.value} onChange={onSliderChange} />
      )}
      <button type="button" className="perform-button" onClick={onPerform}>
        Perform
      </button>
    </section>
  );
}
