import { parseQuery, type LogLine, type QueryTerm } from '@najimu/dashboard/react';

const isMeant = (line: LogLine, { key, value }: QueryTerm): boolean => {
  if (key === undefined) return line.text.toLowerCase().includes(value.toLowerCase());
  return String(key === 'level' ? line.level : line.fields?.[key]) === value;
};

/** What a server of logs does: the lines that all of the query is true for. */
export function findLines(lines: readonly LogLine[], query: string): LogLine[] {
  const terms = parseQuery(query);
  return lines.filter((line) => terms.every((term) => isMeant(line, term) !== term.not));
}

/** The words to mark in the lines that were found. */
export const wordsOf = (query: string): string =>
  parseQuery(query)
    .filter(({ key, not }) => key === undefined && !not)
    .map(({ value }) => value)
    .join(' ');
