/**
 * <UiSteps /> in the `.md` export: a step's text under its number.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { underNumber } from './markdown';

test('a step of one paragraph is its text', () => {
  assert.equal(underNumber('Click "Add".\n'), 'Click "Add".\n');
});

test('a second paragraph stays under the number', () => {
  assert.equal(
    underNumber('Fill in the fields.\nYou can keep local users.\n'),
    'Fill in the fields.\n    You can keep local users.\n',
  );
});

test('a list stays under the number', () => {
  assert.equal(
    underNumber('Fill in the fields:\n- **Name**\n- **Role**\n'),
    'Fill in the fields:\n    - **Name**\n    - **Role**\n',
  );
});

test('a blank line is left blank', () => {
  assert.equal(underNumber('One.\n\nTwo.\n'), 'One.\n\n    Two.\n');
});
