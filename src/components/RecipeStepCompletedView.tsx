import type { RecipeProgram } from '../types.ts';
import { RecipeItemsGrid } from './RecipeItemsGrid.tsx';

type RecipeStepCompletedViewProps = {
  program: RecipeProgram;
  onStartOver: () => void;
};

export function RecipeStepCompletedView({ program, onStartOver }: RecipeStepCompletedViewProps) {
  return (
    <>
      <h2>Done</h2>
      <p>You finished all steps.</p>
      <RecipeItemsGrid items={program.finalWorld} />
      <button type="button" onClick={onStartOver}>Start over</button>
    </>
  );
}
