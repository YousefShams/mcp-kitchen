import { text } from '../text/messages.ts';
import { BookIcon, RestartIcon } from './GameIcons.tsx';

type SideTabsProps = {
  onOpenRecipes: () => void;
  onStartOver: () => void;
};

/** Recipes and start-over actions in the top bar. */
export function SideTabs({ onOpenRecipes, onStartOver }: SideTabsProps) {
  return (
    <nav className="side-tabs" aria-label="Game tools">
      <button
        type="button"
        className="side-tab"
        onClick={onOpenRecipes}
        title={text('recipes')}
        aria-label={text('recipes')}
      >
        <BookIcon />
      </button>
      <button
        type="button"
        className="side-tab"
        onClick={onStartOver}
        title={text('startOver')}
        aria-label={text('startOver')}
      >
        <RestartIcon />
      </button>
    </nav>
  );
}
