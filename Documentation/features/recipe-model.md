# Recipe model

## Purpose

Recipe JSON describes **what happens in cooking** (`action`). The engine derives **world effects** and default **player interactions** at compile time. Authors may override `interaction` only; `effects` are never authored in JSON.

## Entry points

- Vocabulary and tuning: `src/recipeConstants.ts` (`CUT_TECHNIQUE`, `CUT_SIZE`, `INGREDIENT_FORM`, `ACTION_DEFAULTS`, `REAL_TO_GAME_TIME`)
- Schema: `src/types.ts` (`actionSchema`, `recipeStepSchema`, `INGREDIENT_STATE`; picklists built from those constants)
- Derivation: `src/recipeActionPlanner.ts` (`resolveAction`, `gameSecondsFromMinutes`)
- Compile: `src/recipeCompiler.ts` (`compileRecipe`)

## Step shape

```json
{
  "id": "step_1",
  "label": "Dice the onion",
  "hint": "Swipe across the onion five times.",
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

## Actions

Supported `action.type` values: `cut`, `crack`, `transfer`, `mix`, `measure`, `heat`, `melt`, `cook`, `fold`, `squeeze`.

`melt` and `cook` require `minutes` (real-world); in-game wait seconds are computed at plan time via `REAL_TO_GAME_TIME` in `recipeConstants.ts`.

## Objects

Ingredients may include `amount` (`value` + `unit`) and `state` (`whole`, `chopped`, `diced`, `cooked`, `melted`, etc.).

## Testing

- `npm run build`
- Load each file under `public/recipes/` in the game or via `compileRecipe` in a script.
