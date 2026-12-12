export const normalizeSearch = (value: string) =>
  value
    .toLocaleLowerCase()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u200c\u200f\u200e]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const matchesSearch = (query: string, ...values: string[]) =>
  normalizeSearch(values.join(' ')).includes(normalizeSearch(query));
