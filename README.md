# Simple cooking game

A minimal cooking lesson: same recipe JSON and SVG artwork as the main game, but **no SVG validation**, **no Watch mode**, and **no pointer gestures**. Advance steps with **Perform** (and a range slider on value steps).

Example recipes live in [`public/recipes/`](public/recipes/).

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
| JSON editor | localStorage, ingredients screen |
