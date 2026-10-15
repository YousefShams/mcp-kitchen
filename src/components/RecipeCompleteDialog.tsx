import { filterCounterTrayObjects } from '../shared/ingredientPresentation.ts';
import type { RecipeProgram } from '../shared/types.ts';
import { GameDialog } from './GameDialog.tsx';
import { RecipeObjectIcon } from './RecipeObjectIcon.tsx';

type RecipeCompleteDialogProps = {
  program: RecipeProgram;
  onStartOver: () => void;
  onChooseRecipe: () => void;
};

/** Shown when every step is done. Not dismissible; the player picks the next action. */
export function RecipeCompleteDialog({ program, onStartOver, onChooseRecipe }: RecipeCompleteDialogProps) {
  return (
    <GameDialog title="Dish complete">
      <p className="dialog-text">You finished all {program.steps.length} steps.</p>
      <ul className="final-world">
        {filterCounterTrayObjects(program.finalWorld).map(object => (
          <li key={object.id} className="object-chip">
            <RecipeObjectIcon object={object} size={56} world={program.finalWorld} />
            <span>{object.label}</span>
          </li>
        ))}
      </ul>
      <div className="dialog-actions">
        <button type="button" className="btn btn-green" onClick={onStartOver}>
          Start over
        </button>
        <button type="button" className="btn" onClick={onChooseRecipe}>
          Choose recipe
        </button>
      </div>
    </GameDialog>
  );
}
