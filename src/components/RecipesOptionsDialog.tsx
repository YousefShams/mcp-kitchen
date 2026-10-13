import { GameDialog } from './GameDialog.tsx';

export type RecipeListEntry = { file: string };

type RecipesOptionsDialogProps = {
  entries: RecipeListEntry[];
  onSelectFile: (file: string) => void;
  onClose: () => void;
};

/** Lists example recipes from `public/recipes/index.json`. */
export function RecipesOptionsDialog({ entries, onSelectFile, onClose }: RecipesOptionsDialogProps) {
  return (
    <GameDialog title="Recipes" onClose={onClose}>
      {entries.length === 0 ? (
        <p className="dialog-text">No recipes are listed in /recipes/index.json.</p>
      ) : (
        <ul className="recipe-choices">
          {entries.map(entry => (
            <li key={entry.file}>
              <button type="button" className="recipe-choice" onClick={() => onSelectFile(entry.file)}>
                {entry.file.replace(/\.json$/, '')}
              </button>
            </li>
          ))}
        </ul>
      )}
    </GameDialog>
  );
}
