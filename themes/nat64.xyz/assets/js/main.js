import './sort.js';
import './copy.js';
import { showStatus } from './status.js';

const table = document.querySelector('table.providers[data-status-url]');
if (table) showStatus(table.dataset.statusUrl);
