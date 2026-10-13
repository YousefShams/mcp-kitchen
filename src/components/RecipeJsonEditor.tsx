type RecipeJsonEditorProps = {
  value: string;
  onChange: (value: string) => void;
  onLoad: () => void;
};

export function RecipeJsonEditor({ value, onChange, onLoad }: RecipeJsonEditorProps) {
  return (
    <section className="panel">
      <h2>Recipe JSON</h2>
      <textarea
        value={value}
        onChange={event => onChange(event.target.value)}
        rows={12}
        spellCheck={false}
      />
      <button type="button" onClick={onLoad}>Load recipe</button>
    </section>
  );
}
