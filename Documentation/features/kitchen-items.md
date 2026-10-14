# Kitchen items

## Purpose

Kitchen tool and container artwork. A filled item can show its contents in two ways:

- **Color:** liquids and batters. The filled state takes mixed colors, weighted by ml.
- **Items:** up to five SVG icons, scattered inside the item's slot.

Every item is one row in `KITCHEN_ITEMS` (`kitchenItems.ts`). What an item can show comes from its SVG and slot, not from a field on the row:

- Items with a `<g id="contents">` group in their SVG take a color: blender, pitcher, pan, pot, baking pan, bowl.
- Items with an `ITEM_SLOTS` entry take icons: the same six containers.
- Every other item (stove, oven, refrigerator, knife, cutting board, grater, spoon, spatula, strainer, whisk, rolling pin, piping bag) is one drawing.

## Entry Points

- `src/assets/kitchen/<id>.svg`: the drawings.
- `src/shared/kitchenItems.ts`: the three item lists, `KITCHEN_ITEMS` (all of them), `ITEM_SLOTS`, `KitchenFill`, and `kitchenItemSvg(id, fill)`.
- `src/shared/colorMix.ts`: `mixColors(portions)`, which mixes `{ color, ml }` portions.
- `src/shared/kitchenContents.ts`: `contentsMarkup(icons, slot)`, which lays icons out inside a slot.
- `src/components/KitchenItemIcon.tsx`: renders an item as an `<img>`.
## Flow

1. Each SVG is imported as raw text with Vite's `?raw` suffix.
2. `kitchenItemSvg` builds the markup for a fill:
   - `{ filled: false }` removes the `<g id="contents">` group.
   - `{ filled: true, portions }` mixes the portions with `mixColors` and puts the result in every `#ff00ff` placeholder. Empty or invalid portions are skipped, and if none are left the color is removed.
   - `{ filled: true, items }` places icons with `contentsMarkup` at the item's `ITEM_SLOTS` rectangle, drawn on top of any color.
3. `KitchenItemIcon` passes the markup through `svgHref` (from `RecipeObjectIcon.tsx`), which replaces `currentColor` with the ink color and encodes it as a data URL.

The game decides which ingredients go to color and which go to items, and passes the results in. The SVG only draws what it is given.

## Common Changes

- **Redraw an item:** edit its SVG. Keep the placeholder and the `<g id="contents">` group intact on color-capable items.
- **Move the icon area:** change the item's entry in `ITEM_SLOTS`.
- **Add an item:** add the SVG, an import, and a `SVG_SOURCES` entry in `kitchenItems.ts`. Then add a row to `KITCHEN_ITEMS`. Add a `<g id="contents">` group to the SVG and an `ITEM_SLOTS` entry only if it's a container.

## Traps

- The placeholder color `#ff00ff` must not be used as art. Color fills replace every occurrence.
- The `<g id="contents">` group must not contain nested `<g>` elements. The empty state is removed with a non-greedy regex that stops at the first `</g>`.
- Attributes must have values. A bare attribute such as `data-contents` makes the SVG invalid XML, and the browser then shows a broken image.
- Icons are scattered at fixed positions. Five is the cap, and extra icons are skipped with a warning.
- Single-state items ignore their fill, so a slot added to one of them does nothing.
- Ingredient SVGs are nested inside the item, so their own `x`, `y`, `width`, and `height` attributes are removed and replaced.
- Icon SVGs must stay self-contained. Use `currentColor` only for ink, and hardcoded colors for everything else. Images cannot read page CSS variables.
## Testing

- `npm run build` runs the TypeScript check and production build.
- Check the artwork visually after any SVG or slot change, since the build does not render the drawings.
