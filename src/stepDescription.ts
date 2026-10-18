import { RECIPE_ACTION, type CompiledRecipeStep, type RecipeObject } from './shared/types.ts';
import { text } from './text/messages.ts';

function descriptionWithMinutes(description: string, minutes: number): string {
  return text('cookingMinutes', { description, minutes });
}

function descriptionWithAmount(description: string, amount: string): string {
  return text('stepAmount', { description, amount });
}

function amountLabelOf(amount: RecipeObject['amount']): string | undefined {
  if (!amount) return undefined;
  const unit = amount.unit.trim();
  return unit ? `${amount.value} ${unit}` : String(amount.value);
}

/** Speech-bubble text: authored description plus optional suffix from step data. */
export function stepDescriptionForDisplay(step: CompiledRecipeStep): string {
  const { action, description, before } = step;
  if (action.type === RECIPE_ACTION.melt || action.type === RECIPE_ACTION.cook) {
    return descriptionWithMinutes(description, action.minutes);
  }
  if (action.type === RECIPE_ACTION.transfer) {
    const source = before.find(object => object.id === action.source);
    const amount = amountLabelOf(source?.amount);
    if (amount) return descriptionWithAmount(description, amount);
  }
  return description;
}
