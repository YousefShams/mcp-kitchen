import { getRecipeObjectTransition } from '../recipeStepVisuals.ts';
import type { CompiledRecipeStep } from '../shared/types.ts';
import { RecipeObjectIcon } from './RecipeObjectIcon.tsx';

type GameBoardStepVisualChangeProps = {
  step: CompiledRecipeStep;
};

/** Shows what the step does: the container or object before, then after, each with its label. */
export function GameBoardStepVisualChange({ step }: GameBoardStepVisualChangeProps) {
  const { from, to } = getRecipeObjectTransition(step);
  if (!from) return null;

  return (
    <div className="step-transform">
      <figure>
        <RecipeObjectIcon object={from.object} size={84} world={from.world} />
        <figcaption>{from.object.label}</figcaption>
      </figure>
      {to && (
        <>
          <span className="step-arrow" aria-hidden="true">→</span>
          <figure>
            <RecipeObjectIcon object={to.object} size={84} world={to.world} />
            <figcaption>{to.object.label}</figcaption>
          </figure>
        </>
      )}
    </div>
  );
}
