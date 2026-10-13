import { GameDialog } from './GameDialog.tsx';

type RecipeJsonDialogProps = {
  value: string;
  onChange: (value: string) => void;
  onLoad: () => void;
  onClose: () => void;
};

/** Dev tool: edit recipe JSON text and load it into the board. */
export function RecipeJsonDialog({ value, onChange, onLoad, onClose }: RecipeJsonDialogProps) {
  return (
    <GameDialog title="Recipe JSON" onClose={onClose}>
      <textarea
        className="json-editor"
        value={value}
        onChange={event => onChange(event.target.value)}
        rows={14}
        spellCheck={false}
      />
      <div className="dialog-actions">
        <button type="button" className="btn btn-green" onClick={onLoad}>
          Load recipe
        </button>
      </div>
    </GameDialog>
  );
}
