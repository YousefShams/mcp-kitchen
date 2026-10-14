import { readFile } from 'node:fs/promises';
import {
  RESOURCE_MIME_TYPE,
  registerAppResource,
} from '@modelcontextprotocol/ext-apps/server';
import type { McpServer } from '@modelcontextprotocol/server';

export const gameUiResourceUri = 'ui://cooking/game.html';

/** `npm run build` writes the single-file game here. */
const bundledGameHtml = new URL('../../dist/index.html', import.meta.url);

export function registerGameUiResource(server: McpServer): void {
  registerAppResource(
    server,
    'cooking-game',
    gameUiResourceUri,
    { mimeType: RESOURCE_MIME_TYPE },
    async () => ({
      contents: [
        {
          uri: gameUiResourceUri,
          mimeType: RESOURCE_MIME_TYPE,
          text: await readGameHtml(),
        },
      ],
    }),
  );
}

async function readGameHtml(): Promise<string> {
  try {
    return await readFile(bundledGameHtml, 'utf8');
  } catch {
    throw new Error('dist/index.html is missing. Run `npm run build` before starting the server.');
  }
}
