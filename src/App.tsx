import { useCallback, useEffect, useState } from 'react';
import { GameScreen, type GamePanel } from './components/GameScreen.tsx';
import type { RecipeListEntry } from './components/RecipesOptionsDialog.tsx';
import * as GameplaySession from './gameplaySession.ts';
import { compileRecipe } from './recipeCompiler.ts';
import type { GameplaySession as GameplaySessionState, RecipeProgram } from './shared/types.ts';

/**
 * The page: loads example recipes, owns runtime game state and which dialog is open,
 * and hands data to `GameScreen`. Game rules live in `recipeCompiler.ts` and `gameplaySession.ts`.
 */
export function App() {
  const [recipeList, setRecipeList] = useState<RecipeListEntry[]>([]);
  const [compiledRecipe, setCompiledRecipe] = useState<RecipeProgram | null>(null);
  const [gameplaySession, setGameplaySession] = useState<GameplaySessionState>(() => GameplaySession.createGameplaySession());
  const [loadError, setLoadError] = useState<string | null>(null);
  const [recipeJsonText, setRecipeJsonText] = useState('');
  const [openPanel, setOpenPanel] = useState<GamePanel | null>(null);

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

  const onSliderChange = (value: number) => {
    if (!compiledRecipe) return;
    setGameplaySession(previous => GameplaySession.setSliderValue(compiledRecipe, previous, value));
  };

  const onLoadRecipeJson = () => {
    try {
      const parsed = JSON.parse(recipeJsonText) as unknown;
      void loadJson(parsed);
    } catch {
      setLoadError('Recipe JSON text is not valid JSON.');
    }
  };

  const onSelectRecipe = (file: string) => {
    setOpenPanel(null);
    void loadFile(file);
  };

  return (
    <GameScreen
      program={compiledRecipe}
      gameplaySession={gameplaySession}
      done={done}
      isLoadingRecipe={compiledRecipe === null && loadError === null}
      recipeEntries={recipeList}
      recipeJsonText={recipeJsonText}
      openPanel={openPanel}
      loadError={loadError}
      onOpenPanel={setOpenPanel}
      onClosePanel={() => setOpenPanel(null)}
      onSelectRecipe={onSelectRecipe}
      onRecipeJsonChange={setRecipeJsonText}
      onLoadRecipeJson={onLoadRecipeJson}
      onPerform={onPerform}
      onSliderChange={onSliderChange}
      onStartOver={() => setGameplaySession(GameplaySession.createGameplaySession())}
    />
  );
}
