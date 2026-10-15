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
   - `GameTopBar`: game name, step progress, and music mute.
   - `GameMusic`: looped track from `public/audio/game-music.mp3`.
   - `SideTabs`: opens `RecipesOptionsDialog` (`openPanel = 'recipes'`) or `RecipeJsonDialog` (`'recipeJson'`), or starts over.
   - `GameBoard` with `GameBoardRecipeSteps` (cards marked done, current, or upcoming from `gameplaySession.index`) and `GameBoardDetailsPanel` (speech bubble, `GameBoardStepVisualChange`, progress pill, `ValueSlider` for value steps, Perform).
   - `GameIngredientsRow`: objects on the counter, with the current step's object and target highlighted (`focusedIdsOf`).
3. Perform calls `GameplaySession.perform`. When every step is done, `RecipeCompleteDialog` appears and is not dismissible.

## Common Changes

- **Look and colors:** edit the `:root` tokens in `src/styles.css`. Components use tokens, not raw colors.
- **Background:** artwork in `src/assets/game-background.svg`, mounted by `src/components/GameBackground.tsx`.
- **Step card or detail content:** `GameBoardRecipeSteps.tsx`, `GameBoardDetailsPanel.tsx`, `GameBoardStepVisualChange.tsx`.
- **Which objects are highlighted or shown in the step visual change:** `src/recipeStepVisuals.ts`. `getRecipeObjectTransition` returns a before picture and an after picture. Each picture is the container the object is in, drawn from that side of the step (the bowl with eggs, then the pan with eggs). An object outside any container is drawn alone (for example eggs before cracking, or Butter → Melted butter when nothing holds it). A container is found from the object's `location`. After the step, a target container also counts when the object has no location yet (for example eggs cracked into the bowl). Container `fill` and `insideLabels` are set at compile time on each world snapshot; icons read them from the `RecipeObject`. The step grid cards draw the same before picture as the detail card's "from" side, so both show the same asset. These are presentation helpers and must not change game state.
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
