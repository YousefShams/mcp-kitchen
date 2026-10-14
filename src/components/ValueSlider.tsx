import { RECIPE_INTERACTION, type RecipeInteraction, type ValueInteraction } from '../shared/types.ts';

type ValueSliderProps = {
  interaction: ValueInteraction;
  value: number;
  onChange: (value: number) => void;
};

function valueLabel(interaction: ValueInteraction, value: number): string {
  if (interaction.labels) {
    const index = Math.round((value - interaction.min) / interaction.step);
    return interaction.labels[index] ?? `${value} ${interaction.unit}`;
  }
  return `${value} ${interaction.unit}`;
}

export function ValueSlider({ interaction, value, onChange }: ValueSliderProps) {
  return (
    <label className="value-slider">
      <span>{valueLabel(interaction, value)}</span>
      <input
        type="range"
        min={interaction.min}
        max={interaction.max}
        step={interaction.step}
        value={value}
        onChange={event => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function isValueInteraction(interaction: RecipeInteraction): interaction is ValueInteraction {
  return interaction.type === RECIPE_INTERACTION.value;
}
