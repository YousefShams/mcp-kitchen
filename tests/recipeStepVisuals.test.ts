import assert from 'node:assert/strict';
import test from 'node:test';
import { getRecipeObjectTransition } from '../src/recipeStepVisuals.ts';
import { OBJECT_KIND, RECIPE_EFFECT_OP, type CompiledRecipeStep, type RecipeObject } from '../src/shared/types.ts';

const blender: RecipeObject = {
  id: 'blender',
  label: 'Blender',
  kind: OBJECT_KIND.tool,
  assetId: 'blender',
};

const shake: RecipeObject = {
  id: 'shake',
  label: 'strawberry milkshake',
  kind: OBJECT_KIND.ingredient,
  form: 'liquid',
  emoji: '🥤',
  color: '#f7a8b8',
  location: 'blender',
};

function mixStep(before: RecipeObject[], after: RecipeObject[]): CompiledRecipeStep {
  return {
    label: 'Blend',
    description: 'Blend until smooth.',
    action: { type: 'mix', tool: 'blender', target: 'blender', sources: ['a'], output: { id: 'shake', label: 'shake', form: 'liquid', color: '#f7a8b8', emoji: '🥤' } },
    hint: 'Stir',
    interaction: { type: 'stir', source: 'blender', target: 'blender', count: 1 },
    effects: [{ op: RECIPE_EFFECT_OP.merge, objects: ['a'], output: { id: 'shake', label: 'shake', kind: OBJECT_KIND.ingredient, form: 'liquid', emoji: '🥤', color: '#f7a8b8', location: 'blender' } }],
    before,
    after,
  };
}

test('mix with merge output shows container before and product after', () => {
  const step = mixStep([blender], [blender, shake]);
  const { from, to } = getRecipeObjectTransition(step);
  assert.equal(from?.object.id, 'blender');
  assert.equal(from?.world, step.before);
  assert.equal(to?.object.id, 'blender');
  assert.equal(to?.world, step.after);
});

test('cook step shows the container when the source is already inside a tool', () => {
  const pot: RecipeObject = {
    id: 'pot',
    label: 'Pot',
    kind: OBJECT_KIND.tool,
    assetId: 'pot',
    fill: { filled: true, items: [{ emoji: '🍝', color: '#f2d28b' }] },
  };
  const pasta: RecipeObject = {
    id: 'pasta',
    label: 'fettuccine',
    kind: OBJECT_KIND.ingredient,
    form: 'solid',
    emoji: '🍝',
    color: '#f2d28b',
    location: 'pot',
  };
  const step: CompiledRecipeStep = {
    label: 'Cook the pasta',
    description: 'Cook.',
    action: { type: 'cook', source: 'pasta', minutes: 10, result: { label: 'cooked fettuccine', form: 'solid', state: 'cooked' } },
    hint: 'Wait',
    interaction: { type: 'wait', subject: 'pasta', seconds: 1 },
    effects: [],
    before: [pot, pasta],
    after: [pot, pasta],
  };
  const { from, to } = getRecipeObjectTransition(step);
  assert.equal(from?.object.id, 'pot');
  assert.equal(to, undefined);
});

test('stir without merge output shows only the before container', () => {
  const step = mixStep([blender], [blender]);
  step.effects = [];
  const { from, to } = getRecipeObjectTransition(step);
  assert.equal(from?.object.id, 'blender');
  assert.equal(to, undefined);
});
