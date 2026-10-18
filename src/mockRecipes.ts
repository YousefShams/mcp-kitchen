import { parseRecipeListResult, type RecipeListResult } from './shared/types.ts';

/**
 * Dev-only stand-in for the MCP host. Loads the saved recipes from `data/recipes.json` so the
 * game can run with `npm run dev` and `?mock=1` without the server or a tunnel.
 * The dynamic import sits behind `import.meta.env.DEV` in the caller, so production builds never include it.
 */
export function isMockRequested(): boolean {
  return new URLSearchParams(window.location.search).has('mock');
}

export async function loadMockRecipes(): Promise<RecipeListResult> {
  const response = await fetch('/data/recipes.json');
  if (!response.ok) {
    throw new Error(`Could not load mock recipes: ${response.status}`);
  }
  const data: unknown = await response.json();
  return parseRecipeListResult(data);
}
