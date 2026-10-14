import {
  RECIPE_ACTION,
  RECIPE_INTERACTION,
  type CompiledRecipeStep,
  type RecipeInteraction,
} from '../shared/types.ts';

type GameBoardDetailsHintProps = {
  hint: string;
  interaction: RecipeInteraction;
  currentCount: number;
};

export function stepDescriptionForDisplay(step: CompiledRecipeStep): string {
  const { action } = step;
  if (action.type !== RECIPE_ACTION.melt && action.type !== RECIPE_ACTION.cook) {
    return step.description;
  }
  return `${step.description} (${action.minutes} mins)`;
}

function repeatTotalOf(interaction: RecipeInteraction): number | undefined {
  switch (interaction.type) {
    case RECIPE_INTERACTION.tap:
    case RECIPE_INTERACTION.swipe:
    case RECIPE_INTERACTION.stir:
      return interaction.count;
    default:
      return undefined;
  }
}

export function GameBoardDetailsHint({
  hint,
  interaction,
  currentCount,
}: GameBoardDetailsHintProps) {
  const repeatTotal = repeatTotalOf(interaction);

  return (
    <div className="step-hint-row">
      <p className="step-pill">{hint}</p>
      {repeatTotal !== undefined && repeatTotal > 1 && (
        <span className="step-count-badge">
          {currentCount}/{repeatTotal}
        </span>
      )}
    </div>
  );
}
