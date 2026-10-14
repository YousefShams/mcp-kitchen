import type { SavedRecipe } from '../shared/types.ts';
import { GameDialog } from './GameDialog.tsx';

type SavedRecipesDialogProps = {
  recipes: SavedRecipe[];
  loaded: boolean;
  /** The recipe saved most recently by `create-recipe`, marked as new. */
  highlightedId: string | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClose: () => void;
};

const createdFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

/** Saved recipes from the host, newest first. Selecting one starts it. */
export function SavedRecipesDialog({ recipes, loaded, highlightedId, selectedId, onSelect, onClose }: SavedRecipesDialogProps) {
  return (
    <GameDialog title="Recipes" onClose={onClose}>
      {!loaded ? (
        <p className="dialog-text">Loading recipes…</p>
      ) : recipes.length === 0 ? (
        <p className="dialog-text">No saved recipes yet. Ask the assistant to create one.</p>
      ) : (
        <ul className="recipe-choices">
          {recipes.map(saved => (
            <li key={saved.id}>
              <button
                type="button"
                className="recipe-choice"
                data-selected={saved.id === selectedId}
                onClick={() => onSelect(saved.id)}
              >
                <span className="recipe-choice-title">{saved.recipe.title}</span>
                <span className="recipe-choice-meta">
                  {saved.id === highlightedId && <span className="recipe-choice-new">New</span>}
                  {createdFormat.format(new Date(saved.createdAt))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </GameDialog>
  );
}
