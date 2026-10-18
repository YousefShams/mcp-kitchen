import './gameProgressBar.css';

type GameProgressBarProps = {
  value: number;
  label: string;
  className?: string;
};

/** Shared presentation for recipe completion and timed cooking progress. */
export function GameProgressBar({ value, label, className = '' }: GameProgressBarProps) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);

  return (
    <div
      className={`game-progress-bar ${className}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <div className="game-progress-track" aria-hidden="true">
        <div className="game-progress-fill" style={{ width: `${percent}%` }} />
      </div>
      <span className="game-progress-label">{label}</span>
    </div>
  );
}
