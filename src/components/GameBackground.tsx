import gameBackgroundSvg from '../assets/game-background.svg';

/** Full-screen decorative kitchen backdrop (SVG in `src/assets/game-background.svg`). */
export function GameBackground() {
  return (
    <img
      src={gameBackgroundSvg}
      className="game-background"
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}
