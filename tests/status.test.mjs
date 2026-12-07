import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMonitors, providerState } from '../themes/nat64.xyz/assets/js/status-core.js';

const monitors = new Map([[1, 'success'], [2, 'success'], [3, 'danger'], [4, 'paused'], [5, 'danger']]);

test('should be operational when all active monitors are up', () => {
  assert.equal(providerState([1, 2, 4], monitors).label, 'Operational');
});
test('should be degraded when some monitors are down', () => {
  assert.equal(providerState([1, 3], monitors).label, 'Degraded');
});
test('should be an outage when all active monitors are down', () => {
  assert.equal(providerState([3, 4, 5], monitors).label, 'Outage');
});
test('should have no state without an active, known monitor', () => {
  assert.equal(providerState([4, 99], monitors), null);
  assert.equal(providerState([], monitors), null);
});
test('should read monitor states from the feed', () => {
  const map = parseMonitors({ status: 'ok', data: [{ monitorId: 7, statusClass: 'success' }] });
  assert.equal(map.get(7), 'success');
});
test('should reject an unexpected feed', () => {
  assert.throws(() => parseMonitors({ status: 'fail' }), /Unexpected status feed/);
});
