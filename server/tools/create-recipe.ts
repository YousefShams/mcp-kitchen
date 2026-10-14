import { registerAppTool } from '@modelcontextprotocol/ext-apps/server';
import type { McpServer } from '@modelcontextprotocol/server';
import { compileRecipe } from '../../src/recipeCompiler.ts';
import { recipeFileSchema, recipeListResultSchema } from '../../src/types.ts';
import { gameUiResourceUri } from '../resources/game-ui.ts';
import { listRecipes, saveRecipe } from '../stores/recipe-store.ts';

export function registerCreateRecipeTool(server: McpServer): void {
  registerAppTool(
    server,
    'create-recipe',
    {
      description,
      inputSchema: recipeFileSchema,
      outputSchema: recipeListResultSchema,
      _meta: { ui: { resourceUri: gameUiResourceUri } },
    },
    async (input) => {
      const compiled = compileRecipe(input);
      if (!compiled.ok) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Recipe rejected: ${compiled.failure.message}. Fix it and call create-recipe again.`,
            },
          ],
        };
      }

      const saved = await saveRecipe(input);
      const recipes = await listRecipes();
      return {
        structuredContent: { recipes, savedRecipeId: saved.id },
        content: [
          {
            type: 'text',
            text: `Saved "${saved.recipe.title}". The cooking game is open with your recipes, newest first.`,
          },
        ],
      };
    },
  );
}

/** The model reads this text to write valid recipes, so it states the game's rules, not just the shape. */
const description = `Save a cooking recipe and open the cooking game, which lists saved recipes newest first.

A recipe is a playable lesson:
- "objects": ingredients, containers, and tools. Each has a unique short "id", a "label", a "kind" (ingredient | container | tool), and an inline "svg" icon. Icons must be a single <svg> element with a viewBox, no external references, and "currentColor" for outlines.
- "steps": each step has a "label", a "hint", one "interaction", and "effects" applied in order after the player completes the interaction.
- Interactions refer to objects by id:
  - tap: subject, optional target, count (default 1)
  - drag: source, target
  - stir: source, target, count (default 1)
  - value: subject, min, max, step, target, unit, optional labels. The target must lie between min and max and be min + k*step for a whole number k.
  - wait: subject, seconds (default 1)
- Effects:
  - move: object goes into container
  - change: object gets new "values" (for example {"label": "Melted butter"} or {"form": "liquid"})
  - merge: "objects" (at least one id) combine into "output", a new object. The output id may reuse an input id.

Keep it to at most 40 objects and 60 steps. If the result says the recipe was rejected, fix the named field and call this tool again.`;