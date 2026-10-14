import { BookIcon, RestartIcon } from './GameIcons.tsx';

type SideTabsProps = {
  /** `column` sits beside the board on wide screens; `ribbon` sits inside the recipe bar on narrow screens. */
  variant: 'column' | 'ribbon';
  onOpenRecipes: () => void;
  onStartOver: () => void;
};

/** Orange tabs that open saved recipes or start the recipe over. Same buttons in both variants. */
export function SideTabs({ variant, onOpenRecipes, onStartOver }: SideTabsProps) {
  return (
    <nav className={`side-tabs side-tabs--${variant}`} aria-label="Game tools">
      <button type="button" className="side-tab" onClick={onOpenRecipes} title="Recipes" aria-label="Recipes">
        <BookIcon />
      </button>
      <button type="button" className="side-tab" onClick={onStartOver} title="Start over" aria-label="Start over">
        <RestartIcon />
      </button>
    </nav>
  );
}
