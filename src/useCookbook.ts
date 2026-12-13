import { useCallback, useEffect, useMemo, useState } from 'react';
import * as GameplaySession from './gameplaySession.ts';
import { connectMcpHost, listRecipesFromServer } from './mcpHost.ts';
import { createRecipeToolName } from './shared/constants.ts';
import { compileRecipe } from './recipeCompiler.ts';
import { isMockRequested, loadMockRecipes } from './mockRecipes.ts';
import type { GameplaySession as GameplaySessionState, Recipe, RecipeProgram, SavedRecipe } from './shared/types.ts';

/**
 * UI controller for the cooking game. Owns runtime state only: the saved recipe list from the host,
 * which recipe is selected, play progress, and whether the list dialog is open. Recipes are
 * saved by the server; the playable program is derived from the selected recipe on each change.
 */
export function useCookbook() {
  const [recipes, setRecipes] = useState<SavedRecipe[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [gameplaySession, setGameplaySession] = useState<GameplaySessionState>(() => GameplaySession.createGameplaySession());
  const [recipesOpen, setRecipesOpen] = useState(false);
  const [draftRecipe, setDraftRecipe] = useState<Recipe | null>(null);
  const [creatingRecipe, setCreatingRecipe] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const result = await listRecipesFromServer();
      setRecipes(result.recipes);
      setLoadError(null);
    } catch {
      // Keep the last list on screen; only the message changes.
      setLoadError('Could not refresh saved recipes.');
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (import.meta.env.DEV && isMockRequested()) {
      // Dev-only: show recipes from data/recipes.json instead of connecting to the host.
      void loadMockRecipes()
        .then(result => {
          setRecipes(result.recipes);
          setLoadError(null);
        })
        .catch(() => setLoadError('Could not load mock recipes from data/recipes.json.'))
        .finally(() => setLoaded(true));
      return;
    }

    connectMcpHost({
      onRecipesFromTool: (result) => {
        setRecipes(result.recipes);
        setHighlightedId(result.savedRecipeId ?? null);
        setLoaded(true);
        setLoadError(null);
        if (result.savedRecipeId) {
          setCreatingRecipe(false);
          setDraftRecipe(null);
          setSelectedId(result.savedRecipeId);
          setGameplaySession(GameplaySession.createGameplaySession());
          setRecipesOpen(false);
        } else {
          setCreatingRecipe(false);
          setRecipesOpen(true);
        }
      },
      onCreateRecipePending: () => {
        setCreatingRecipe(true);
      },
      onCreateRecipeInput: (input) => {
        const compiled = compileRecipe(input);
        if (!compiled.ok) return;
        setCreatingRecipe(false);
        setDraftRecipe(compiled.program.recipe);
        setSelectedId(null);
        setGameplaySession(GameplaySession.createGameplaySession());
        setRecipesOpen(false);
        setLoadError(null);
      },
      onToolFailed: () => {
        setCreatingRecipe(false);
        setLoaded(true);
        setLoadError('Could not show recipes from the last tool result.');
      },
      onConnected: (hostContext) => {
        const creating = hostContext?.toolInfo?.tool.name === createRecipeToolName;
        if (creating) {
          setCreatingRecipe(true);
          return;
        }
        void refresh();
      },
      onConnectFailed: () => {
        setLoaded(true);
        setLoadError('Could not connect to the host.');
      },
    });
  }, [refresh]);

  const selectedRecipe = useMemo((): SavedRecipe | null => {
    if (selectedId) {
      return recipes.find(recipe => recipe.id === selectedId) ?? null;
    }
    if (draftRecipe) {
      return { id: '', createdAt: '', recipe: draftRecipe };
    }
    return null;
  }, [recipes, selectedId, draftRecipe]);

  const compiled = useMemo(
    () => (selectedRecipe ? compileRecipe(selectedRecipe.recipe) : null),
    [selectedRecipe],
  );
  const program: RecipeProgram | null = compiled?.ok ? compiled.program : null;
  const compileError = compiled && !compiled.ok ? compiled.failure.message : null;

  const done = program ? GameplaySession.isComplete(program, gameplaySession) : false;

  const selectRecipe = useCallback((id: string) => {
    setDraftRecipe(null);
    setSelectedId(id);
    setGameplaySession(GameplaySession.createGameplaySession());
    setRecipesOpen(false);
  }, []);

  const perform = useCallback(() => {
    if (!program) return;
    setGameplaySession(previous => GameplaySession.perform(program, previous));
  }, [program]);

  const setSliderValue = useCallback((value: number) => {
    if (!program) return;
    setGameplaySession(previous => GameplaySession.setSliderValue(program, previous, value));
  }, [program]);

  const startOver = useCallback(() => {
    setGameplaySession(GameplaySession.createGameplaySession());
  }, []);

  return {
    recipes,
    loaded,
    highlightedId,
    selectedId,
    program,
    gameplaySession,
    done,
    recipesOpen,
    creatingRecipe,
    loadError: loadError ?? compileError,
    openRecipes: () => setRecipesOpen(true),
    closeRecipes: () => setRecipesOpen(false),
    selectRecipe,
    perform,
    setSliderValue,
    startOver,
  };
}
