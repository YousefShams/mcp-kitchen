import { MusicOffIcon, MusicOnIcon } from './GameIcons.tsx';

type GameTopBarProps = {
  completedSteps: number;
  totalSteps: number;
  musicMuted: boolean;
  onToggleMusicMuted: () => void;
};

/** Top bar: game name plate, step progress, and music mute. */
export function GameTopBar({ completedSteps, totalSteps, musicMuted, onToggleMusicMuted }: GameTopBarProps) {
  const percent = totalSteps === 0 ? 0 : (completedSteps / totalSteps) * 100;
  const musicLabel = musicMuted ? 'Turn music on' : 'Mute music';

  return (
    <header className="game-hud">
      <div className="game-title-plate">Cooking game</div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${percent}%` }} />
        <span className="progress-label">
          {totalSteps > 0 ? `${completedSteps} / ${totalSteps} steps` : 'Pick a recipe'}
        </span>
      </div>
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
