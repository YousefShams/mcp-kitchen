import { text } from '../text/messages.ts';
import { MusicOffIcon, MusicOnIcon } from './GameIcons.tsx';
import { GameProgressBar } from './GameProgressBar.tsx';
import { SideTabs } from './SideTabs.tsx';

type GameTopBarProps = {
  completedSteps: number;
  totalSteps: number;
  musicMuted: boolean;
  onToggleMusicMuted: () => void;
  onOpenRecipes: () => void;
  onStartOver: () => void;
};

/** Top bar: recipes / start over, step progress, and music mute. */
export function GameTopBar({
  completedSteps,
  totalSteps,
  musicMuted,
  onToggleMusicMuted,
  onOpenRecipes,
  onStartOver,
}: GameTopBarProps) {
  const progress = totalSteps === 0 ? 0 : completedSteps / totalSteps;
  const musicLabel = text(musicMuted ? 'turnMusicOn' : 'muteMusic');

  return (
    <header className="game-hud">
      <SideTabs onOpenRecipes={onOpenRecipes} onStartOver={onStartOver} />
      <GameProgressBar
        value={progress}
        label={totalSteps > 0
          ? text('recipeProgress', { completed: completedSteps, total: totalSteps })
          : text('progressPickRecipe')}
      />
      <button
        type="button"
        className="music-toggle"
        onClick={onToggleMusicMuted}
        title={musicLabel}
        aria-label={musicLabel}
      >
        {musicMuted ? <MusicOffIcon /> : <MusicOnIcon />}
      </button>
    </header>
  );
}
