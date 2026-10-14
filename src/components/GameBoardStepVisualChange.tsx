import { containerFillOf } from '../containerContents.ts';
import { getRecipeObjectTransition } from '../stepFocus.ts';
import type { CompiledRecipeStep } from '../shared/types.ts';
import { RecipeObjectIcon } from './RecipeObjectIcon.tsx';

type GameBoardStepVisualChangeProps = {
  step: CompiledRecipeStep;
};

/** Shows what the step does: object → target (or object → changed look), each with its label. */
export function GameBoardStepVisualChange({ step }: GameBoardStepVisualChangeProps) {
  const { from, to } = getRecipeObjectTransition(step);
  if (!from) return null;

  return (
    <div className="step-transform">
      <figure>
        <RecipeObjectIcon object={from} size={84} fill={containerFillOf(from, step.before)} />
        <figcaption>{from.label}</figcaption>
      </figure>
      {to && (
        <>
          <span className="step-arrow" aria-hidden="true">→</span>
          <figure>
            <RecipeObjectIcon object={to} size={84} fill={containerFillOf(to, step.before)} />
            <figcaption>{to.label}</figcaption>
          </figure>
        </>
      )}
    </div>
  );
}
