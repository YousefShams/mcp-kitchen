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
- "objects": ingredients, containers, and tools. Each has a unique short "id", a "label", a "kind" (ingredient | container | tool),
  and an "icon" object: { "kind": "emoji" | "svg", "value": string }.
  Ingredients may use emoji, but only when the emoji depicts this exact ingredient, not the dish it goes into or a related item (for example 🥚 for egg, 🧀 for cheese, but not 🍕 for pizza dough).
  Containers and tools (pans, trays, bowls, ovens, spoons, knives) must always use kind "svg". Emoji is rejected for them.
  When unsure whether an emoji fits, use kind "svg".
  For kind "svg", value is one <svg viewBox="0 0 64 64"> with only these elements: g, path, circle, ellipse, rect, line, polyline, polygon.
  Svg icons must be fully colored: use hex fill and stroke on the shapes so the object looks like itself. Plain outline-only or single-color silhouettes are not allowed.
  Allowed attributes: viewBox, width, height, fill, fill-opacity, stroke, stroke-opacity, stroke-width, stroke-linecap, stroke-linejoin, opacity,
  d, cx, cy, r, rx, ry, x, y, x1, y1, x2, y2, points, transform. No text, defs, gradients, clip paths, ids, style, or url(...) references.
  Make the icon detailed and accurate: draw the object the way it really looks, with about 6–15 shapes, realistic proportions, and the parts
  that identify it (oven door and control knobs, pan rim, bowl contents, whisk wires, jar lid). Use several colors with hex fills, shading,
  and highlights, and stroke for outlines and details. Use stroke="currentColor" only for the outline, never for the whole icon.
  Every object in a recipe must have a different icon: never reuse an icon for two objects, even if they are both containers or tools.
  An icon with a disallowed element or attribute is rejected, and a recipe with duplicate icons is rejected.
  For kind "emoji", value is one emoji (or ZWJ sequence), not HTML.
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