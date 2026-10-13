# Simple cooking game

A minimal cooking lesson: same recipe JSON and SVG artwork as the main game, but **no SVG validation**, **no Watch mode**, and **no pointer gestures**. Advance steps with **Perform** (and a range slider on value steps).

Example recipes live in [`public/recipes/`](public/recipes/). The game screen is documented in [`Documentation/features/game-screen.md`](Documentation/features/game-screen.md).

## Run

```sh
npm install
npm run dev
```

## Scope

| Kept | Removed |
| --- | --- |
| `move` / `change` / `merge` effects | SVG allowlist |
| Example recipes in `public/recipes/` | Watch playback |
| Inline SVG as images | Stir circles, drag-and-drop |
| JSON editor (in a dialog from the side tabs) | localStorage, ingredients screen |
