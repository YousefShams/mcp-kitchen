import assert from 'node:assert/strict';
import test from 'node:test';
import { stepDescriptionForDisplay } from '../src/stepDescription.ts';
import { OBJECT_KIND, RECIPE_ACTION, type CompiledRecipeStep, type RecipeObject } from '../src/shared/types.ts';

function stepOf(
  action: CompiledRecipeStep['action'],
  description: string,
  before: RecipeObject[] = [],
): CompiledRecipeStep {
  return {
    label: 'Test',
    description,
    action,
    hint: '',
    interaction: { type: 'drag', source: 'a', target: 'b' },
    effects: [],
    before,
    after: [],
  };
}

const flour: RecipeObject = {
  id: 'flour',
  label: 'Flour',
  kind: OBJECT_KIND.ingredient,
  amount: { value: 300, unit: 'g' },
};

test('cook and melt append minutes; transfers append the source amount when known', () => {
  assert.equal(
    stepDescriptionForDisplay(stepOf(
      { type: RECIPE_ACTION.cook, source: 'pizza', minutes: 12, result: { label: 'Pizza' } },
      'Bake until golden.',
    )),
    'Bake until golden. (12 mins)',
  );
  assert.equal(
    stepDescriptionForDisplay(stepOf(
      { type: RECIPE_ACTION.transfer, source: 'flour', target: 'bowl' },
      'Put flour in the bowl.',
      [flour],
    )),
    'Put flour in the bowl. (300 g)',
  );
  assert.equal(
    stepDescriptionForDisplay(stepOf(
      { type: RECIPE_ACTION.transfer, source: 'flour', target: 'bowl' },
      'Put flour in the bowl.',
    )),
    'Put flour in the bowl.',
  );
});
