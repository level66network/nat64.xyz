import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sortByText, nextDirection } from '../themes/nat64.xyz/assets/js/sort-core.js';

const rows = [{ name: 'ZTVI' }, { name: 'level66' }, { name: 'Trex' }];
const key = (row) => row.name;

test('should sort ascending ignoring case', () => {
  assert.deepEqual(sortByText(rows, key, 'ascending').map(key), ['level66', 'Trex', 'ZTVI']);
});
test('should sort descending', () => {
  assert.deepEqual(sortByText(rows, key, 'descending').map(key), ['ZTVI', 'Trex', 'level66']);
});
test('should not mutate the input', () => {
  sortByText(rows, key, 'ascending');
  assert.equal(rows[0].name, 'ZTVI');
});
test('should toggle direction, starting ascending', () => {
  assert.equal(nextDirection(null), 'ascending');
  assert.equal(nextDirection('ascending'), 'descending');
  assert.equal(nextDirection('descending'), 'ascending');
});
