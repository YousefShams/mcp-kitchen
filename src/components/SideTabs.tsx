import { BookIcon, RestartIcon } from './GameIcons.tsx';

type SideTabsProps = {
  onOpenRecipes: () => void;
  onStartOver: () => void;
};

/** Vertical orange tab column: open the saved recipes, or start the current recipe over. */
export function SideTabs({ onOpenRecipes, onStartOver }: SideTabsProps) {
  return (
    <nav className="side-tabs" aria-label="Game tools">
      <button type="button" className="side-tab" onClick={onOpenRecipes} title="Recipes" aria-label="Recipes">
        <BookIcon />
      </button>
      <button type="button" className="side-tab" onClick={onStartOver} title="Start over" aria-label="Start over">
        <RestartIcon />
      </button>
    </nav>
  );
}
