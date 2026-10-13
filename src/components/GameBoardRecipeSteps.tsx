import { getRecipeObjectBeforeAndAfter } from '../stepFocus.ts';
import type { RecipeProgram } from '../types.ts';
import { RecipeObjectIcon } from './RecipeObjectIcon.tsx';

type StepStatus = 'done' | 'current' | 'upcoming';

/** Presentation status derived from the runtime step index on each render. Not stored. */
function stepStatusAt(stepIndex: number, currentIndex: number): StepStatus {
  if (stepIndex < currentIndex) return 'done';
  if (stepIndex === currentIndex) return 'current';
  return 'upcoming';
}

type GameBoardRecipeStepsProps = {
  program: RecipeProgram;
  currentIndex: number;
};

/** Grid of step cards: done steps get a check, the current step is highlighted. */
export function GameBoardRecipeSteps({ program, currentIndex }: GameBoardRecipeStepsProps) {
  return (
    <ol className="step-grid">
      {program.steps.map((step, index) => {
        const status = stepStatusAt(index, currentIndex);
        const { before } = getRecipeObjectBeforeAndAfter(step);
        return (
          <li key={index} className="step-card" data-status={status}>
            <span className="step-card-number">{index + 1}</span>
            {status === 'done' && <span className="step-card-badge">✓</span>}
            {before && <RecipeObjectIcon object={before} size={52} />}
            <span className="step-card-label">{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
