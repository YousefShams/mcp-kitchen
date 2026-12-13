import assert from 'node:assert/strict';
import test from 'node:test';
import { compileRecipe } from '../src/recipeCompiler.ts';

const panBakeRecipe = {
  title: 'Pan bake',
  ingredients: [
    { id: 'crust', label: 'Crust', emoji: '🍪', color: '#c8a46e', form: 'solid', amount: { value: 1, unit: 'cup' } },
    { id: 'batter', label: 'Batter', emoji: '🥣', color: '#f7f0dc', form: 'liquid', amount: { value: 1, unit: 'cup' } },
  ],
  tools: [{ id: 'pan', assetId: 'bakingPan' }],
  steps: [
    { label: 'Crust in pan', description: 'Add crust.', action: { type: 'transfer', source: 'crust', target: 'pan' } },
    { label: 'Batter in pan', description: 'Add batter.', action: { type: 'transfer', source: 'batter', target: 'pan' } },
    {
      label: 'Bake',
      description: 'Bake.',
      action: {
        type: 'cook',
        source: 'batter',
        minutes: 1,
        result: { label: 'Cake', form: 'solid', state: 'cooked', emoji: '🍰', color: '#f3d9a4' },
      },
    },
  ],
};

test('cook in a container removes other ingredients in that container', () => {
  const compiled = compileRecipe(panBakeRecipe);
  assert.ok(compiled.ok);
  const world = compiled.program.finalWorld;
  assert.equal(world.some(object => object.id === 'crust'), false);
  const cake = world.find(object => object.id === 'batter');
  assert.ok(cake);
  assert.equal(cake.emoji, '🍰');
  assert.equal(cake.location, 'pan');
});
