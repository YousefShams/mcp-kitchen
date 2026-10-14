import { BookIcon, BracesIcon, RestartIcon } from './GameIcons.tsx';

type SideTabsProps = {
  /** `column` sits beside the board on wide screens; `ribbon` sits inside the recipe bar on narrow screens. */
  variant: 'column' | 'ribbon';
  onOpenRecipes: () => void;
  onOpenRecipeJson: () => void;
  onStartOver: () => void;
};

/** Orange tabs that open the recipes and recipe JSON dialogs, or start the recipe over. Same buttons in both variants. */
export function SideTabs({ variant, onOpenRecipes, onOpenRecipeJson, onStartOver }: SideTabsProps) {
  return (
    <nav className={`side-tabs side-tabs--${variant}`} aria-label="Game tools">
      <button type="button" className="side-tab" onClick={onOpenRecipes} title="Recipes" aria-label="Recipes">
        <BookIcon />
      </button>
      <button type="button" className="side-tab" onClick={onOpenRecipeJson} title="Recipe JSON" aria-label="Recipe JSON">
        <BracesIcon />
      </button>
      <button type="button" className="side-tab" onClick={onStartOver} title="Start over" aria-label="Start over">
        <RestartIcon />
      </button>
    </nav>
  );
}
