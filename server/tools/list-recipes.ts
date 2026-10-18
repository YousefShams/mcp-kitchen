import { registerAppTool } from '@modelcontextprotocol/ext-apps/server';
import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { listRecipesToolName } from '../../src/shared/constants.ts';
import { gameUiResourceUri } from '../resources/game-ui.ts';
import { listRecipes } from '../stores/recipe-store.ts';

/** App-only: the game UI calls this to refresh its list. The model does not see it. */
export function registerListRecipesTool(server: McpServer): void {
  registerAppTool(
    server,
    listRecipesToolName,
    {
      description: 'List saved cooking recipes, newest first.',
      inputSchema: z.object({}),
      _meta: { ui: { resourceUri: gameUiResourceUri } },
    },
    async () => {
      const recipes = await listRecipes();
      return {
        structuredContent: { recipes },
        content: [{ type: 'text', text: `${recipes.length} saved recipes.` }],
      };
    },
  );
}
