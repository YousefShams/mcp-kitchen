import type { KitchenFill, KitchenItemId } from '../shared/kitchenItems.ts';
import { kitchenItemSvg } from '../shared/kitchenItemSvg.ts';
import { svgHref } from './RecipeObjectIcon.tsx';

type KitchenItemIconProps = {
  id: KitchenItemId;
  fill?: KitchenFill;
  size?: number;
};

export function KitchenItemIcon({ id, fill, size = 72 }: KitchenItemIconProps) {
  return (
    <img
      src={svgHref(kitchenItemSvg(id, fill))}
      alt=""
      width={size}
      height={size}
      className="object-icon"
      draggable={false}
    />
  );
}
