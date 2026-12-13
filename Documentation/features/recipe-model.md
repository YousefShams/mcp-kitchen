# Recipe model

## Purpose

Recipe JSON describes **what happens in cooking** (`action`). The engine derives **world effects** and default **player interactions** at compile time. Authors may override `interaction` only; `effects` are never authored in JSON.

## Entry points

- Vocabulary: `src/shared/types.ts` (`CUT_TECHNIQUE`, `CUT_SIZE`, `INGREDIENT_FORM`) and `src/shared/kitchenItemCatalog.ts` (`KITCHEN_ITEMS`)
- Tuning: `src/shared/recipeConstants.ts` (`ACTION_DEFAULTS`, `REAL_TO_GAME_TIME`, `CUT_SWIPE_COUNT_BY_SIZE`, `CUT_TECHNIQUES_USING_SWIPE`)
- Schema: `src/shared/types.ts` (`recipeFileSchema`, `recipeIngredientSchema`, `recipeToolSchema`, `actionSchema`, `recipeStepSchema`, `INGREDIENT_STATE`; picklists built from those constants)
- Derivation: `src/recipeActionPlanner.ts` (`resolveAction`, `gameSecondsFromMinutes`)
- Compile: `src/recipeCompiler.ts` (`compileRecipe`)

## Step shape

```json
{
  "id": "step_1",
  "label": "Dice the onion",
  "description": "Dice the onion into small pieces on the cutting board.",
  "action": {
    "type": "cut",
    "technique": "dice",
    "source": "onion",
    "tool": "knife",
    "surface": "cutting_board",
    "target": "bowl",
    "size": "small"
  }
}
```

Optional `interaction` overrides the default from the action registry.

`description` is authored in JSON and shown in the speech bubble. It says how to do the step. The `hint` is not authored. Each action planner in `src/recipeActionPlanner.ts` returns it with the effects and interaction, and the compiler copies it onto the step. It uses the text templates in `src/stepHint.ts`, for example "Drag the salt into the bowl." or "Tap the eggs 2 times.". The game shows it above the Perform button. If a step's JSON `interaction` overrides the default, the hint still describes the planner's default interaction.

## Actions

Supported `action.type` values: `cut`, `crack`, `transfer`, `mix`, `measure`, `heat`, `melt`, `cook`, `squeeze`.

`melt` and `cook` require `minutes` (real-world); in-game wait seconds are computed at plan time via `REAL_TO_GAME_TIME` in `src/shared/recipeConstants.ts`. The speech bubble appends `(minutes mins)` for those steps via `stepDescriptionForDisplay` in `src/stepDescription.ts`. Transfer steps (including compiler-generated mix prelude adds) append `(value unit)` from the source ingredient’s `amount` in the step’s `before` world.

For `heat`, the hint above Perform uses **Cool** when `target` is below the midpoint of `min`–`max`, and **Heat** otherwise (`isCoolingTarget` in `src/stepHint.ts`).

When `cook` runs on an ingredient that has `location` set, every **other** ingredient in that container is **removed** from the world (for example crust mix left in the pan when the batter bakes). Only the cooked source remains in the container, then its fields update from `action.result`.

## Ingredients and tools

A recipe has two lists:

- `ingredients`: each has `id`, `label`, an `emoji` depicting the ingredient, required `color`, required `amount` (`value` + `unit`), and optional `form`, `state`, `properties`. `state` can be `whole`, `chopped`, `diced`, `cooked`, `melted`, etc.
- `tools`: each is `{ "id": "<unique in this recipe>", "assetId": "<kitchen item id>" }`.
  - `id` is the name the steps use, such as `bowl` or `bowl2`. Two tools can share an `assetId` as long as their ids differ.
- `assetId` must be one of the ids in `KITCHEN_ITEMS` (`src/shared/kitchenItemCatalog.ts`). It sets the tool's label and the SVG the UI draws.

The compiler sets `kind` on each world object from the list it came from (`ingredient` or `tool`). Recipe JSON has no `kind` field and no `contentArea`. The compiler rejects duplicate ids across ingredients and tools.

**`RecipeObject`** (in `types.ts`) is the full counter shape after compile: recipe fields plus `kind`, runtime fields (`location`, `opacity`, … from effects), and on tools `fill` / `insideLabels` from `withContainerPresentation`. Those runtime and presentation fields are not part of `recipeIngredientSchema` / `recipeToolSchema`. Valibot only validates merge `output` payloads via an internal `mergeEffectOutputSchema` on derived effects. Ingredient artwork is always an emoji; kitchen tools use their built-in SVG asset.

Action `tool`, `target`, `source`, and `subject` values are object ids, so a tool referenced by an action must be listed in `tools` by its `id`.

`schemaVersion` is 3.

## Testing

- `npm run build`
- Load each file under `public/recipes/` in the game or via `compileRecipe` in a script.
