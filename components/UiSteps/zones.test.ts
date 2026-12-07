/**
 * <UiSteps />: the boxes a step lights over its frame. What a guide writes
 * (numbers in % of the frame) becomes a position and the shade around it.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shadePath, toZone, toZones, zoneStyle } from './zones';

test('a box of four numbers is kept as it is', () => {
  assert.deepEqual(toZone([45.4, 56.3, 14.8, 7.7]), [45.4, 56.3, 14.8, 7.7]);
});

test('a box that leaves the frame is cut to it', () => {
  assert.deepEqual(toZone([90, 95, 20, 20]), [90, 95, 10, 5]);
  assert.deepEqual(toZone([-5, -5, 20, 20]), [0, 0, 15, 15]);
});

test('what is no box is dropped', () => {
  assert.equal(toZone([1, 2, 3]), null);
  assert.equal(toZone([1, 2, 3, '4']), null);
  assert.equal(toZone([1, 2, Number.NaN, 4]), null);
  assert.equal(toZone('1,2,3,4'), null);
  assert.equal(toZone([10, 10, 0, 5]), null);
  assert.equal(toZone([120, 10, 5, 5]), null);
});

test('the boxes of a step: the drawable ones, in order', () => {
  assert.deepEqual(toZones([[1, 2, 3, 4], 'x', [5, 6, 7, 8]]), [
    [1, 2, 3, 4],
    [5, 6, 7, 8],
  ]);
  assert.deepEqual(toZones(undefined), []);
});

test('a box is placed in % of its frame', () => {
  assert.deepEqual(zoneStyle([45.4, 56.3, 14.8, 7.7]), {
    left: '45.4%',
    top: '56.3%',
    width: '14.8%',
    height: '7.7%',
  });
});

test('the shade goes round the frame and round each box', () => {
  assert.equal(
    shadePath([[10, 20, 30, 40]]),
    'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 10% 20%, 10% 60%, 40% 60%, 40% 20%, 10% 20%, 0% 0%)',
  );
  const two = shadePath([
    [10, 20, 30, 40],
    [60.8, 25.9, 38.4, 52],
  ]);
  assert.ok(
    two?.endsWith(
      '60.8% 25.9%, 60.8% 77.9%, 99.2% 77.9%, 99.2% 25.9%, 60.8% 25.9%, 0% 0%)',
    ),
  );
});

test('no box, no shade', () => {
  assert.equal(shadePath([]), null);
});
