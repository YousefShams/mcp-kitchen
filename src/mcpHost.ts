import {
  App,
  applyDocumentTheme,
  applyHostFonts,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';
import type { McpUiHostContext } from '@modelcontextprotocol/ext-apps';
import { createRecipeToolName, listRecipesToolName } from './shared/constants.ts';
import { parseRecipeListResult as parseRecipeListContent, type RecipeListResult } from './shared/types.ts';

/**
 * The bridge to the MCP host. The game runs in a sandboxed iframe, so it cannot fetch
 * local files; saved recipes arrive as tool results or through `list-recipes`.
 */

const mcpApp = new App({ name: 'Cooking game', version: '1.0.0' });

export type McpHostHandlers = {
  onRecipesFromTool: (result: RecipeListResult) => void;
  /** Host opened the UI for `create-recipe` (before arguments or save finish). */
  onCreateRecipePending?: () => void;
  /** Fired when the host streams `create-recipe` arguments before the tool finishes. */
  onCreateRecipeInput?: (recipe: Record<string, unknown>) => void;
  onToolFailed: () => void;
  onConnected: (hostContext: McpUiHostContext | undefined) => void;
  onConnectFailed: () => void;
};

let connection: Promise<void> | null = null;

/** Connects once. React StrictMode runs effects twice in development, so a second call is ignored. */
export function connectMcpHost(handlers: McpHostHandlers): void {
  if (connection) return;

  mcpApp.ontoolinput = (params) => {
    const toolName = mcpApp.getHostContext()?.toolInfo?.tool.name;
    if (toolName !== createRecipeToolName) return;
    handlers.onCreateRecipePending?.();
    if (params.arguments) {
      handlers.onCreateRecipeInput?.(params.arguments);
    }
  };

  mcpApp.ontoolresult = (result) => {
    try {
      handlers.onRecipesFromTool(parseRecipeListResult(result));
    } catch {
      handlers.onToolFailed();
    }
  };

  mcpApp.onhostcontextchanged = (ctx) => {
    applyHostAppearance(ctx);
    notifyCreateRecipePending(ctx, handlers);
  };

  connection = mcpApp.connect().then(
    () => {
      const ctx = mcpApp.getHostContext();
      applyHostAppearance(ctx);
      notifyCreateRecipePending(ctx, handlers);
      handlers.onConnected(ctx);
    },
    () => {
      connection = null;
      handlers.onConnectFailed();
    },
  );
}

export async function listRecipesFromServer(): Promise<RecipeListResult> {
  return parseRecipeListResult(
    await mcpApp.callServerTool({ name: listRecipesToolName, arguments: {} }),
  );
}

function notifyCreateRecipePending(ctx: McpUiHostContext | undefined, handlers: McpHostHandlers): void {
  if (ctx?.toolInfo?.tool.name === createRecipeToolName) {
    handlers.onCreateRecipePending?.();
  }
}

function applyHostAppearance(ctx: McpUiHostContext | undefined) {
  if (!ctx) return;
  if (ctx.theme) applyDocumentTheme(ctx.theme);
  if (ctx.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
  if (ctx.styles?.css?.fonts) applyHostFonts(ctx.styles.css.fonts);
}

/** Parses a tool result. Throws on `isError` or malformed data, so callers show a failure instead of guessing. */
function parseRecipeListResult(result: {
  isError?: boolean;
  structuredContent?: unknown;
}): RecipeListResult {
  if (result.isError) {
    throw new Error('tool_error');
  }
  return parseRecipeListContent(result.structuredContent);
}
