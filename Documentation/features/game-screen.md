# Game screen

## Purpose

The recipe-playing screen: a landscape kitchen scene with a step board, a counter tray, and dev tools in dialogs. Game rules are not here. They live in `src/recipeCompiler.ts` and `src/gameplaySession.ts`.

## Entry Points

- `src/main.tsx` loads fonts and styles, then renders `App`.
- `src/App.tsx` owns runtime state (`compiledRecipe`, `gameplaySession`, `openPanel`) and passes data to `GameScreen`.
- `src/components/GameScreen.tsx` composes the layout and decides which dialog is visible.

## Flow

1. `App` fetches `/recipes/index.json`, then the first recipe, and compiles it with `compileRecipe`.
2. `GameScreen` renders:
   - `GameTopBar`: recipes and start-over actions, step progress, and music mute.
   - `GameMusic`: looped track from `public/audio/game-music.mp3`.
   - `GameBoard` with `GameBoardRecipeSteps` (cards marked done, current, or upcoming from `gameplaySession.index`) and `GameBoardDetailsPanel` (speech bubble, `GameBoardStepVisualChange`, progress pill, `ValueSlider` for value steps, Perform).
   - `GameIngredientsRow`: objects on the counter, with the current step's object and target highlighted (`focusedIdsOf`).
3. Perform calls `GameplaySession.perform`. When every step is done, `RecipeCompleteDialog` appears and is not dismissible.

## Common Changes

- **Look and colors:** edit the `:root` tokens in `src/styles.css`. Components use tokens, not raw colors.
- **Background:** artwork in `src/assets/game-background.svg`, mounted by `src/components/GameBackground.tsx`.
- **Step card or detail content:** `GameBoardRecipeSteps.tsx`, `GameBoardDetailsPanel.tsx`, `GameBoardStepVisualChange.tsx`.
- **Which objects are highlighted or shown in the step visual change:** `src/recipeStepVisuals.ts`. `getRecipeObjectTransition` returns a before picture and sometimes an after picture. If an ingredient already has `location` set, the board draws that **container** (with compile-time `fill`) instead of the loose ingredient. Mix/stir steps show the target container once before the step and the merge output from `step.after` when the step has a merge effect (again as the container when the product is inside a tool); otherwise only the before container. Other steps follow actor/receiver rules; when actor and receiver are the same id, only one before picture is shown. Step grid cards use the same `from` picture as the detail panel. These helpers do not change game state.
- **New dialog:** build it on `GameDialog.tsx`, then add an `openPanel` value in `GameScreen.tsx` and a branch in `App.tsx`.

## Traps

- `GameBoardRecipeSteps` status is derived from the runtime index on every render. Do not store it.
- `RecipeCompleteDialog` has no `onClose`, so it cannot be dismissed. Render it before the other dialogs so a dialog opened from it stacks on top.
- The game is pointer and touch only. Do not add keyboard shortcuts or key listeners (for example Escape to close) to dialogs.
- `GameScreen` reads `program` as nullable. Keep the no-recipe branch (loading or pick-a-recipe) when adding board content.
- `RecipeObjectIcon` renders ingredient emojis directly and replaces `currentColor` in built-in kitchen tool SVGs with a dark ink color. Ingredient JSON must not contain authored SVG markup.

## Testing

- `npm run build` runs the TypeScript check and production build.
- Manual check: pick each example recipe, perform through all steps, use the value slider on value steps, open and close the Recipes and Recipe JSON dialogs, load a bad JSON to see the error banner, and check the completion dialog.
