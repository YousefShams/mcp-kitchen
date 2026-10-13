import type { ReactNode } from 'react';

type GameBoardProps = {
  title: string;
  children: ReactNode;
};

/** Cream board card with a ribbon title. Children lay out the step grid and detail panel. */
export function GameBoard({ title, children }: GameBoardProps) {
  return (
    <section className="recipe-board">
      <h2 className="ribbon">{title}</h2>
      <div className="board-body">{children}</div>
    </section>
  );
}
