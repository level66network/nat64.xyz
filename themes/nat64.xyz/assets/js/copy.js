const RESET_MS = 2000;

const addCopyButton = (cell) => {
  const provider = cell.closest('tr').cells[0].textContent.trim();
  // Resolver settings take addresses, not hostnames. Only IPv6 addresses contain a colon.
  const addresses = [...cell.querySelectorAll('code')].map((code) => code.textContent.trim()).filter((value) => value.includes(':'));
  if (addresses.length === 0) return;

  const button = document.createElement('button');
  let timer;

  const show = (icon, label) => {
    button.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#icon-${icon}"/></svg>`;
    button.dataset.icon = icon;
    button.title = label;
    button.setAttribute('aria-label', label);
  };
  const reset = () => show('copy', `Copy DNS64 addresses: ${provider}`);

  button.type = 'button';
  button.className = 'btn copy';
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(addresses.join('\n'));
      show('check', 'Copied');
    } catch {
      show('cross', 'Copy failed');
    }
    clearTimeout(timer);
    timer = setTimeout(reset, RESET_MS);
  });
  reset();

  const row = document.createElement('div');
  row.className = 'copy-row';
  row.append(...cell.childNodes, button);
  cell.append(row);
};

if (navigator.clipboard) document.querySelectorAll('table.providers td[data-copy]').forEach(addCopyButton);
