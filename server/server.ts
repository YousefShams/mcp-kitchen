import { McpServer } from '@modelcontextprotocol/server';
import { registerGameUiResource } from './resources/game-ui.ts';
import { registerCreateRecipeTool } from './tools/create-recipe.ts';
import { registerListRecipesTool } from './tools/list-recipes.ts';

export function createServer(): McpServer {
  const server = new McpServer({
    name: 'Cooking game',
    version: '1.0.0',
  });

  registerCreateRecipeTool(server);
  registerListRecipesTool(server);
  registerGameUiResource(server);

  return server;
}
