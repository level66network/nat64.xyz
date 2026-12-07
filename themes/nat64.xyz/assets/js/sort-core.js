export const nextDirection = (current) => (current === 'ascending' ? 'descending' : 'ascending');

export const sortByText = (items, key, direction) => {
  const factor = direction === 'ascending' ? 1 : -1;
  return [...items].sort((a, b) => factor * key(a).localeCompare(key(b), 'en', { sensitivity: 'base' }));
};
