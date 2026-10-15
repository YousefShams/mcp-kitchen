import { useEffect, useRef } from 'react';
import { getRecipeObjectTransition } from '../recipeStepVisuals.ts';
import type { RecipeProgram } from '../shared/types.ts';
import { RecipeObjectIcon } from './RecipeObjectIcon.tsx';

type StepStatus = 'done' | 'current' | 'upcoming';

/** Presentation status derived from the runtime step index on each render. Not stored. */
function stepStatusAt(stepIndex: number, currentIndex: number): StepStatus {
  if (stepIndex < currentIndex) return 'done';
  if (stepIndex === currentIndex) return 'current';
  return 'upcoming';
}

type GameBoardRecipeStepsProps = {
  program: RecipeProgram;
  currentIndex: number;
};

/** How far to scroll so the range [start, end] fits inside [viewStart, viewEnd]. Zero when it already fits. */
function scrollAmountToReveal(start: number, end: number, viewStart: number, viewEnd: number): number {
  if (start < viewStart) return start - viewStart;
  if (end > viewEnd) return end - viewEnd;
  return 0;
}

/** Scrolls only the step grid (never the page) so the card is fully visible, vertically on wide screens and sideways on narrow ones. */
function revealCardInGrid(grid: HTMLElement, card: HTMLElement): void {
  const gridBox = grid.getBoundingClientRect();
  const cardBox = card.getBoundingClientRect();
  // Matches the 1.5rem (24px) fade on the step grid, so the card never lands inside the faded edge.
  const margin = 24;
  const left = scrollAmountToReveal(cardBox.left - margin, cardBox.right + margin, gridBox.left, gridBox.right);
  const top = scrollAmountToReveal(cardBox.top - margin, cardBox.bottom + margin, gridBox.top, gridBox.bottom);
  if (left !== 0 || top !== 0) {
    grid.scrollBy({ left, top, behavior: 'smooth' });
  }
}

/** Grid of step cards: done steps get a check, the current step is highlighted and kept in view. */
export function GameBoardRecipeSteps({ program, currentIndex }: GameBoardRecipeStepsProps) {
  const gridRef = useRef<HTMLOListElement>(null);

  // Runs after each step change (and on mount), so the current card scrolls into view when it is off screen.
  useEffect(() => {
    const grid = gridRef.current;
    const card = grid?.children[currentIndex];
    if (grid && card instanceof HTMLElement) {
      revealCardInGrid(grid, card);
    }
  }, [currentIndex]);

  return (
    <ol className="step-grid" ref={gridRef}>
      {program.steps.map((step, index) => {
        const status = stepStatusAt(index, currentIndex);
        // The same picture as the step detail's "from" side, so the grid and the detail show the same asset.
        const { from } = getRecipeObjectTransition(step);
        return (
          <li key={index} className="step-card" data-status={status}>
            <span className="step-card-number">{index + 1}</span>
            {status === 'done' && <span className="step-card-badge">✓</span>}
            {from && <RecipeObjectIcon object={from.object} size={52} world={from.world} />}
            <span className="step-card-label">{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
