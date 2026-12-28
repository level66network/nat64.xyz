const RESET_MS = 2000;

const addCopyButton = (cell) => {
  const provider = cell.closest('tr').cells[0].textContent.trim();
  const servers = [...cell.querySelectorAll('code')].map((code) => code.textContent.trim()).join('\n');
  const button = document.createElement('button');
  let timer;

  const show = (text, label) => {
    button.textContent = text;
    button.setAttribute('aria-label', label);
  };
  const reset = () => show('Copy', `Copy DNS64 servers: ${provider}`);

  button.type = 'button';
  button.className = 'btn btn--secondary copy';
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(servers);
      show('Copied', 'Copied');
    } catch {
      show('Failed', 'Copy failed');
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
