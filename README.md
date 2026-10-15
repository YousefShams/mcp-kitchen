# Simple cooking game

A minimal cooking lesson: recipe JSON uses emoji ingredients and built-in SVG kitchen tools, with **no Watch mode** and **no pointer gestures**. Advance steps with **Perform** (and a range slider on value steps).

Example recipes live in [`public/recipes/`](public/recipes/). See [`Documentation/features/recipe-model.md`](Documentation/features/recipe-model.md) for actions, validation, and schema version 2. The game screen is in [`Documentation/features/game-screen.md`](Documentation/features/game-screen.md).

## Run

```sh
npm install
npm run dev
```

## Scope

| Kept | Removed |
| --- | --- |
| Action-based steps (engine-derived effects) | SVG allowlist |
| Example recipes in `public/recipes/` | Watch playback |
| Emoji ingredients and built-in tool SVGs | Stir circles, drag-and-drop |
| JSON editor (in a dialog from the side tabs) | localStorage, ingredients screen |
