const STATES = {
  ok: { key: 'ok', label: 'Operational' },
  warn: { key: 'warn', label: 'Degraded' },
  down: { key: 'down', label: 'Outage' },
};

export const parseMonitors = (feed) => {
  if (feed?.status !== 'ok' || !Array.isArray(feed.data)) throw new Error('Unexpected status feed');
  return new Map(feed.data.map((monitor) => [monitor.monitorId, monitor.statusClass]));
};

/* Paused and unknown monitors say nothing about the service. */
export const providerState = (ids, monitors) => {
  const active = ids.map((id) => monitors.get(id)).filter((state) => state === 'success' || state === 'danger');
  if (active.length === 0) return null;
  const down = active.filter((state) => state === 'danger').length;
  if (down === 0) return STATES.ok;
  return down === active.length ? STATES.down : STATES.warn;
};
