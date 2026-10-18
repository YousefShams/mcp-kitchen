import { RECIPE_INTERACTION, type RecipeInteraction } from '../shared/types.ts';
import { text } from '../text/messages.ts';

type GameBoardDetailsHintProps = {
  hint: string;
  interaction: RecipeInteraction;
  currentCount: number;
};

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
          {text('repeatProgress', { count: currentCount, total: repeatTotal })}
        </span>
      )}
    </div>
  );
}
