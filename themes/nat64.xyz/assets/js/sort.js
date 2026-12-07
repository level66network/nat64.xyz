import { nextDirection, sortByText } from './sort-core.js';

const makeSortable = (table) => {
  const body = table.tBodies[0];
  const headers = [...table.tHead.rows[0].cells];

  const sortBy = (header) => {
    const direction = nextDirection(header.getAttribute('aria-sort'));
    const text = (row) => row.cells[header.cellIndex].textContent.trim();
    headers.forEach((other) => other.removeAttribute('aria-sort'));
    header.setAttribute('aria-sort', direction);
    body.append(...sortByText([...body.rows], text, direction));
  };

  headers.filter((header) => header.hasAttribute('data-sort')).forEach((header) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = header.textContent;
    button.addEventListener('click', () => sortBy(header));
    header.replaceChildren(button);
  });
};

document.querySelectorAll('table.providers').forEach(makeSortable);
