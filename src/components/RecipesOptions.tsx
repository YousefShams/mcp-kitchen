export type RecipeListEntry = { file: string };

type RecipesOptionsProps = {
  entries: RecipeListEntry[];
  onSelectFile: (file: string) => void;
};

export function RecipesOptions({ entries, onSelectFile }: RecipesOptionsProps) {
  return (
    <section className="panel">
      <h2>Examples</h2>
      <div className="row">
        {entries.map(entry => (
          <button key={entry.file} type="button" onClick={() => onSelectFile(entry.file)}>
            {entry.file.replace(/\.json$/, '')}
          </button>
        ))}
      </div>
    </section>
  );
}
