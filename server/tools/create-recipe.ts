import { registerAppTool } from '@modelcontextprotocol/ext-apps/server';
import type { McpServer } from '@modelcontextprotocol/server';
import { toStandardJsonSchema } from '@valibot/to-json-schema';
import { compileRecipe } from '../../src/recipeCompiler.ts';
import { createRecipeToolName } from '../../src/shared/constants.ts';
import { recipeFileSchema } from '../../src/shared/types.ts';
import { gameUiResourceUri } from '../resources/game-ui.ts';
import { listRecipes, saveRecipe } from '../stores/recipe-store.ts';

export function registerCreateRecipeTool(server: McpServer): void {
  registerAppTool(
    server,
    createRecipeToolName,
    {
      description,
      inputSchema: toStandardJsonSchema(recipeFileSchema),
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
              text: `Recipe rejected: ${compiled.failure.message}. Fix it and call ${createRecipeToolName} again.`,
            },
          ],
        };
      }

      const saved = await saveRecipe(compiled.program.recipe);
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

 A recipe has:
- "title": short name.
- "ingredients": each with unique "id", "label", an "emoji" depicting that ingredient, required "color" as hex like "#e8b84a", required "amount" as { "value": number, "unit": string }, and optional "form", "state", "properties". Use form "powder" for dry spices and similar; powder is drawn as a colored pile (emoji is ignored). Liquids on the counter draw in a pitcher; once inside a tool they draw in that container.
- "tools": each { "id": unique in this recipe, "assetId": one of stove, oven, refrigerator, pan, pot, bakingPan, bowl, knife, cuttingBoard, grater, spoon, spatula, strainer, blender, whisk, rollingPin, pipingBag, pitcher, glassCup, plate }.
  Steps refer to tools by "id", not assetId.
- "steps": each with "label", "description" (what the player reads), and "action" (cut, crack, transfer, mix, measure, heat, melt, cook, squeeze). Optional "interaction" overrides defaults.
  Action fields use object ids from ingredients/tools (source, target, tool, surface, subject, etc.). melt and cook need "minutes".
  A mix "output" needs "id", "label", "emoji", "form" (solid, liquid, pieces, disc, or powder), and "color" as a hex value like "#e8b84a". Liquid outputs use a pitcher on the counter or their container when placed in a tool; powder outputs draw as a colored pile.

The engine derives effects and player interactions from actions; do not author effects or hints. If the tool says the recipe was rejected, fix the named issue and call ${createRecipeToolName} again.`;
