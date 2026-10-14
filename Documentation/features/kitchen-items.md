# Kitchen items

## Purpose

Kitchen tool and container artwork. A filled container shows what is inside it in two ways:

- **Liquid layers:** each liquid ingredient (`form: liquid`) is a horizontal band of its color. A liquid with `opacity` below 1 is drawn faded (cooking sets this for the liquids left in the pan). Every liquid gets an equal share of the container, so 2 liquids take half each and 4 take a quarter each. The size of each liquid is ignored.
- **Icons:** every other ingredient is its own SVG, laid out in equal cells inside the container's slot. One icon fills the slot, two take halves, four take quarters. Up to five icons are drawn.

Every item is one row in `KITCHEN_ITEMS` (`kitchenItems.ts`). What an item can show comes from its SVG and its entries in `LIQUID_AREAS` and `ITEM_SLOTS`, not from a field on the row:

- Items with a `<g id="contents">` group take liquid layers: blender, pitcher, pan, pot, baking pan, bowl, glass cup, plate.
- Items with an `ITEM_SLOTS` entry take icons: the same eight containers.
- Every other item (stove, oven, refrigerator, knife, cutting board, grater, spoon, spatula, strainer, whisk, rolling pin, piping bag) is one drawing, and its fill is ignored.

## Entry Points

- `src/assets/kitchen/<id>.svg`: the drawings.
- `src/shared/kitchenItems.ts`: the catalog. `KITCHEN_ITEMS`, `KitchenItemId`, the SVG imports and `SVG_SOURCES`, and `KitchenFill`.
- `src/shared/kitchenItemSvg.ts`: the rendering. `LIQUID_AREAS`, `ITEM_SLOTS`, `kitchenItemSvg(id, fill)`, and `contentsMarkup(icons, slot)`, which lays icons out inside a slot.
- `src/containerContents.ts`: `withContainerPresentation(world)`, called from the compiler to set each tool's `fill` and `insideLabels`.
- `src/components/RecipeObjectIcon.tsx`: draws a tool with its kitchen item SVG and compile-time `fill`.
- `src/components/GameIngredientsRow.tsx`: the counter tray. Shows each container's contents under its name.
- `src/components/KitchenItemIcon.tsx`: renders an item as an `<img>`.

## Flow

1. Each SVG is imported as raw text with Vite's `?raw` suffix.
2. At compile time, `withContainerPresentation` runs on each world snapshot. For every tool it collects ingredients whose `location` is that tool, builds `fill` (liquids as `layers`, others as `items`), and `insideLabels` for the counter tray.
3. `kitchenItemSvg` builds the markup for a fill:
   - `{ filled: false }` removes the `<g id="contents">` group.
   - `{ filled: true, layers }` puts a clip path built from the contents group's shapes into the SVG, then draws one equal band per layer, bottom layer first, inside the item's `LIQUID_AREAS` rectangle. The bands are clipped to the container's shape.
   - `{ filled: true, items }` places icons with `contentsMarkup` at the item's `ITEM_SLOTS` rectangle, drawn on top of the layers.
4. `RecipeObjectIcon` passes the markup through `svgHref`, which replaces `currentColor` with the ink color and encodes it as a data URL.

The compiler decides what goes in a container from each snapshot. The SVG only draws what it is given.

## Common Changes

- **Redraw an item:** edit its SVG. Keep the `<g id="contents">` group on containers. Its shapes are the clip shape for liquids.
- **Move the liquid area:** change the item's entry in `LIQUID_AREAS`. It should cover the container's interior.
- **Move the icon area:** change the item's entry in `ITEM_SLOTS`.
- **Add an item:** add the SVG, an import, and a `SVG_SOURCES` entry in `kitchenItems.ts`. Then add a row to `KITCHEN_ITEMS`. For a container, add a `<g id="contents">` group to the SVG and entries in `LIQUID_AREAS` and `ITEM_SLOTS` in `kitchenItemSvg.ts`.

## Traps

- The contents group holds the clip shape, not a color. Its fills are ignored, so do not rely on them for color.
- The `<g id="contents">` group must not contain nested `<g>` elements. The group is matched with a non-greedy regex that stops at the first `</g>`.
- A liquid area that is too small or outside the container's shape leaves the liquid invisible or clipped.
- Liquid colors must be `#rrggbb`. Other values are skipped with a warning and not drawn.
- Icons share the slot in a grid: 1 fills it, 2 and 3 take columns, 4 is 2×2, and 5 is 3×2. Five is the cap, and extra icons are skipped with a warning.
- Icons are small at tray size, so an icon can be hard to see in the tray even when it is in the container.
- Attributes must have values. A bare attribute such as `data-contents` makes the SVG invalid XML, and the browser then shows a broken image.
- Ingredient SVGs are nested inside the item, so their own `x`, `y`, `width`, and `height` attributes are removed and replaced.
- Icon SVGs must stay self-contained. Use `currentColor` only for ink, and hardcoded colors for everything else. Images cannot read page CSS variables.

## Testing

- `npm run build` runs the TypeScript check and production build.
- Check the artwork visually after any SVG, liquid area, or slot change, since the build does not render the drawings. Play the omelette to the bowl steps to see a liquid layer and an icon together.
