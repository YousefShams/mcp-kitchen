import assert from 'node:assert/strict';
import test from 'node:test';
import { heatHint, isCoolingTarget } from '../src/stepHint.ts';

test('isCoolingTarget is true below the range midpoint', () => {
  assert.equal(isCoolingTarget(4, 0, 25), true);
  assert.equal(isCoolingTarget(160, 0, 250), false);
});

test('heatHint uses Cool for cold targets', () => {
  assert.equal(
    heatHint('baked cheesecake', '4', 'low', 4, 0, 25),
    "Cool the baked cheesecake to low. '4'",
  );
});

test('heatHint uses Heat for hot targets', () => {
  assert.equal(
    heatHint('oven', '160', 'medium-high', 160, 0, 250),
    "Heat the oven to medium-high. '160'",
  );
});
