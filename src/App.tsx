import { useCallback, useEffect, useState } from 'react';
import { RecipeActiveStepView } from './components/RecipeActiveStepView.tsx';
import { RecipeJsonEditor } from './components/RecipeJsonEditor.tsx';
import { RecipeStepCompletedView } from './components/RecipeStepCompletedView.tsx';
import { RecipesOptions, type RecipeListEntry } from './components/RecipesOptions.tsx';
import * as GameplaySession from './gameplaySession.ts';
import { compileRecipe } from './recipeCompiler.ts';
import type { GameplaySession as GameplaySessionState, RecipeProgram } from './types.ts';

/**
 * The page: load example recipes, run the step UI, and edit JSON. Game rules live in
 * `recipeCompiler.ts` and `gameplaySession.ts`; step UI lives under `components/`.
 */
export function App() {
  const [recipeList, setRecipeList] = useState<RecipeListEntry[]>([]);
  const [compiledRecipe, setCompiledRecipe] = useState<RecipeProgram | null>(null);
  const [gameplaySession, setGameplaySession] = useState<GameplaySessionState>(() => GameplaySession.createGameplaySession());
  const [loadError, setLoadError] = useState<string | null>(null);
  const [recipeJsonText, setRecipeJsonText] = useState('');

  useEffect(() => {
    fetch('/recipes/index.json')
      .then(response => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<RecipeListEntry[]>;
      })
      .then(list => setRecipeList(list))
      .catch(() => setLoadError('Could not load /recipes/index.json. Check that public/recipes exists.'));
  }, []);

  const loadJson = useCallback(async (json: unknown) => {
    const result = compileRecipe(json);
    if (!result.ok) {
      setLoadError(result.failure.message);
      return false;
    }
    setCompiledRecipe(result.program);
    setGameplaySession(GameplaySession.createGameplaySession());
    setLoadError(null);
    return true;
  }, []);

  const loadFile = useCallback(async (file: string) => {
    setLoadError(null);
    try {
      const response = await fetch(`/recipes/${file}`);
      if (!response.ok) throw new Error(String(response.status));
      const json = await response.json();
      setRecipeJsonText(JSON.stringify(json, null, 2));
      await loadJson(json);
    } catch {
      setLoadError(`Could not load ${file}.`);
    }
  }, [loadJson]);

  useEffect(() => {
    const first = recipeList[0];
    if (first && !compiledRecipe) void loadFile(first.file);
  }, [recipeList, compiledRecipe, loadFile]);

  const done = compiledRecipe ? GameplaySession.isComplete(compiledRecipe, gameplaySession) : false;

  const onPerform = () => {
    if (!compiledRecipe) return;
    setGameplaySession(previous => GameplaySession.perform(compiledRecipe, previous));
  };

  const onLoadRecipe = () => {
    try {
      const parsed = JSON.parse(recipeJsonText) as unknown;
      void loadJson(parsed);
    } catch {
      setLoadError('Recipe JSON text is not valid JSON.');
    }
  };

  return (
    <main className="app">
      <header>
        <h1>{compiledRecipe?.recipe.title ?? 'Cooking game (simple)'}</h1>
        <p className="lede">Recipe-driven steps with a single Perform control. Same JSON as the main game; no SVG validation or gestures.</p>
      </header>

      <RecipesOptions entries={recipeList} onSelectFile={file => void loadFile(file)} />

      {compiledRecipe && (
        <section className="panel game">
          {done ? (
            <RecipeStepCompletedView
              program={compiledRecipe}
              onStartOver={() => setGameplaySession(GameplaySession.createGameplaySession())}
            />
          ) : (
            <RecipeActiveStepView
              program={compiledRecipe}
              gameplaySession={gameplaySession}
              onPerform={onPerform}
              onSliderChange={value => {
                setGameplaySession(previous => GameplaySession.setSliderValue(compiledRecipe, previous, value));
              }}
            />
          )}
        </section>
      )}

      <RecipeJsonEditor
        value={recipeJsonText}
        onChange={setRecipeJsonText}
        onLoad={onLoadRecipe}
      />

      {loadError && <p className="error" role="alert">{loadError}</p>}
    </main>
  );
}
