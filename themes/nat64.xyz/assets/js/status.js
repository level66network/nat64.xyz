import { parseMonitors, providerState } from './status-core.js';

const TIMEOUT_MS = 8000;

const render = (cell, monitors) => {
  const state = providerState(cell.dataset.monitors.split(',').map(Number), monitors);
  if (!state) return;
  const badge = document.createElement('span');
  badge.className = `state state--${state.key}`;
  badge.textContent = state.label;
  cell.replaceChildren(badge);
};

export const showStatus = async (url) => {
  const cells = [...document.querySelectorAll('td[data-monitors]')];
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const monitors = parseMonitors(await response.json());
    cells.forEach((cell) => render(cell, monitors));
  } catch (error) {
    // The list stays usable; the cells keep their dash.
    console.warn('Could not load provider status from', url, error);
  }
};
