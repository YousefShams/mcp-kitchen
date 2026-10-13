type GameTopBarProps = {
  completedSteps: number;
  totalSteps: number;
};

/** Top bar: game name plate and step progress. */
export function GameTopBar({ completedSteps, totalSteps }: GameTopBarProps) {
  const percent = totalSteps === 0 ? 0 : (completedSteps / totalSteps) * 100;
  return (
    <header className="game-hud">
      <div className="game-title-plate">Cooking game</div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${percent}%` }} />
        <span className="progress-label">
          {totalSteps > 0 ? `${completedSteps} / ${totalSteps} steps` : 'Pick a recipe'}
        </span>
      </div>
    </header>
  );
}
