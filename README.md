# Cooking Game

A small cooking game that runs inside an MCP-capable chat client: ask for a recipe, and play it step by step.

Cooking Game is an MCP App (built on `@modelcontextprotocol/ext-apps`). The server exposes tools for saving recipes plus a React game UI that the host renders next to the conversation. A model writes a recipe as structured JSON, the server validates and saves it, and the game turns it into a playable lesson: emoji ingredients, built-in SVG kitchen tools, and a step board you advance with a Perform button.

## Features

- MCP server with two tools: `create-recipe` (saves a recipe and opens the game) and `list-recipes` (used by the game UI to refresh its list)
- Recipes are plain JSON, validated against a schema before they are saved
- Nine cooking actions: cut, crack, transfer, mix, measure, heat, melt, cook, squeeze
- The engine derives the effects and the player interaction from each action, so recipe authors never write game logic
- Emoji ingredients and 20 built-in SVG kitchen items (pot, pan, bowl, oven, whisk and so on) that show their contents
- Step board with progress bar, hints, a value slider for measure and heat steps, a saved-recipes dialog and a completion dialog
- Single-file build (`dist/index.html`) served by the MCP server as a UI resource
- Dev-only mock mode that loads saved recipes without an MCP host

## Tech stack

| Area | Technology |
| --- | --- |
| UI | React 19, TypeScript, Vite |
| MCP | `@modelcontextprotocol/server`, `@modelcontextprotocol/ext-apps`, Express (Streamable HTTP or stdio) |
| Validation | Valibot (recipe schema), Zod (tool input for `list-recipes`) |
| Bundling | `vite-plugin-singlefile` |
| Tests | Node's built-in test runner, run through `tsx` |

## How it works

1. A host calls `create-recipe` with a recipe. `server/tools/create-recipe.ts` compiles it with `src/recipeCompiler.ts`; a recipe that fails validation is rejected with a message the model can act on.
2. A valid recipe is stored in `data/recipes.json` by `server/stores/recipe-store.ts`, and the tool result carries the saved list.
3. The host renders the game UI resource (`ui://cooking/game.html`). `src/mcpHost.ts` connects the iframe to the host, receives the tool result, and can call `list-recipes` to refresh.
4. `src/recipeActionPlanner.ts` turns each action into effects, a default interaction and a hint. `src/gameplaySession.ts` tracks progress through the compiled steps.

```
server/
  main.ts            HTTP (default) and --stdio entry point
  server.ts          creates the MCP server and registers everything
  tools/             create-recipe, list-recipes
  resources/         game-ui: serves dist/index.html
  stores/            recipe-store: data/recipes.json
src/
  components/        React game screen, board, dialogs, icons
  shared/            schema and types, constants, kitchen item catalog and SVG rendering
  recipeCompiler.ts, recipeActionPlanner.ts, gameplaySession.ts, stepHint.ts, ...
  assets/            kitchen SVGs, background, music
tests/               node:test unit tests
Documentation/       feature notes (see below)
```

## Getting started

Requires Node.js and npm.

```sh
git clone https://github.com/YousefShams/cooking-game.git
cd cooking-game
npm install
npm run build
npm start
```

`npm run build` type-checks and writes the single-file UI to `dist/`, which the server needs before it starts. `npm start` serves MCP over HTTP at `http://localhost:3001/mcp` (set `PORT` to change it). Use `npm run start:stdio` for a stdio transport.

Point an MCP host that supports MCP Apps at the server, then ask it to create a recipe.

### Developing the UI without a host

```sh
npm run dev
```

Open the Vite URL with `?mock=1` appended. In dev mode the game then loads saved recipes from `data/recipes.json` instead of connecting to a host. That file is created the first time a recipe is saved through `create-recipe`; it is gitignored, so a fresh clone does not include it.

### Tests

```sh
npx tsx --test tests/*.test.ts
```

## Recipes

Saved recipes live in `data/recipes.json`. The folder is gitignored because it holds recipes created at runtime. The recipe format (ingredients, tools, steps, actions) is described in [`Documentation/features/recipe-model.md`](Documentation/features/recipe-model.md), and the code of record is `src/shared/types.ts`.

## Documentation

- [Recipe model](Documentation/features/recipe-model.md): actions, validation and compilation
- [Game screen](Documentation/features/game-screen.md): the screen layout and flow
- [Kitchen items](Documentation/features/kitchen-items.md): tool artwork and how containers show their contents

These notes were written during development, and some references in them (for example `public/recipes/` and `src/styles.css`) predate the move to MCP-served recipes and `src/shared/styles.css`.
