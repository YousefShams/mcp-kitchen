import { BookIcon, BracesIcon, RestartIcon } from './GameIcons.tsx';

type SideTabsProps = {
  onOpenRecipes: () => void;
  onOpenRecipeJson: () => void;
  onStartOver: () => void;
};

/** Vertical orange tab column that opens the dev and recipe dialogs. */
export function SideTabs({ onOpenRecipes, onOpenRecipeJson, onStartOver }: SideTabsProps) {
  return (
    <nav className="side-tabs" aria-label="Game tools">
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
