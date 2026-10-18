import * as GameplaySession from '../gameplaySession.ts';
import {
  type GameplaySession as GameplaySessionState,
  type RecipeProgram,
} from '../shared/types.ts';
import { stepDescriptionForDisplay } from '../stepDescription.ts';
import { text } from '../text/messages.ts';
import { GameBoardDetailsHint } from './GameBoardDetailsHint.tsx';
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
        <p className="step-done">{text('allDone')}</p>
      </section>
    );
  }

  return (
    <section className="step-detail">
      <div className="step-detail-header">
        <p className="step-number">
          {text('stepProgress', { step: gameplaySession.index + 1, total: program.steps.length })}
        </p>
      </div>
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
        {text('perform')}
      </button>
    </section>
  );
}
