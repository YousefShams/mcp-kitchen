import type { ReactNode } from 'react';

type GameBoardProps = {
  title: string;
  /** Optional controls shown at the start of the ribbon (the side tabs on narrow screens). */
  toolbar?: ReactNode;
  children: ReactNode;
};

/** Cream board card with a ribbon title. Children lay out the step grid and detail panel. */
export function GameBoard({ title, toolbar, children }: GameBoardProps) {
  return (
    <section className="recipe-board">
      <div className="ribbon">
        {toolbar}
        <h2 className="ribbon-title">{title}</h2>
      </div>
      <div className="board-body">{children}</div>
    </section>
  );
}
