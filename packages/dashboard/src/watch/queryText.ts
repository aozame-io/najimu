/** The words of a query, such as `service:web -status:200 duration:>500 "timed out"`. */

export type QueryTerm = {
  /** What it is about: `status`. Left out for words to look for in the text. */
  key?: string;
  /** `=` where only `key:value` was written. */
  operator: '=' | '>' | '>=' | '<' | '<=';
  /** What it is compared with. */
  value: string;
  /** With a `-` before it: those that are not so. */
  not: boolean;
};

/** A key a user can ask for. */
export type QueryKey = {
  /** As it is written in the query: `service`. */
  key: string;
  /** What it is, below it in the list. */
  label?: string;
  /** The values that are known, for the list. Others can be typed too. */
  values?: readonly string[];
};

type Piece = { text: string; from: number; to: number };

/**
 * What stands between spaces. In quotes a space belongs to it, and `\"` is a quote. The last quote may be
 * missing: a pattern that needs it would try each of many quotes to the end of the text.
 */
const PIECE = /(?:"(?:\\.|[^"\\])*"?|[^\s"])+/gsu;

const piecesOf = (text: string): Piece[] =>
  Array.from(text.matchAll(PIECE), ({ 0: piece, index }) => ({
    text: piece,
    from: index,
    to: index + piece.length,
  }));

const TERM = /^(?<not>-?)(?:(?<key>[^\s":<>=]+):(?<operator>[<>]=?)?)?(?<value>.*)$/su;

const unquoted = (value: string): string =>
  value.replaceAll(/"((?:\\.|[^"\\])*)"?/gsu, (_, inside: string) =>
    inside.replaceAll(/\\(.)/gsu, '$1'),
  );

/** `web`, or `"two words"` */
export const quoted = (value: string): string =>
  value === '' || /[\s"]/u.test(value)
    ? `"${value.replaceAll(/["\\]/gu, (char) => `\\${char}`)}"`
    : value;

const isOperator = (text: string): text is QueryTerm['operator'] =>
  ['>', '>=', '<', '<='].includes(text);

/** The terms of a query. A key without a value yet is left out. */
export function parseQuery(text: string): QueryTerm[] {
  return piecesOf(text).flatMap(({ text: piece }): QueryTerm[] => {
    const { not = '', key, operator = '', value = '' } = TERM.exec(piece)?.groups ?? {};
    if (value === '') return [];
    return [
      {
        ...(key === undefined ? {} : { key }),
        operator: isOperator(operator) ? operator : '=',
        value: unquoted(value),
        not: not === '-',
      },
    ];
  });
}

export type QueryAsk = {
  /** What is looked for: a key, or a value of `key`. */
  key: string | undefined;
  /** What of it is typed. */
  typed: string;
  /** What a choice takes the place of. */
  from: number;
  to: number;
};

/** What is being typed at the caret. `undefined` in the middle of a number to compare with. */
export function askedAt(text: string, caret: number): QueryAsk | undefined {
  const piece = piecesOf(text).find(({ from, to }) => from <= caret && caret <= to);
  if (piece === undefined) return { key: undefined, typed: '', from: caret, to: caret };
  const { not = '', key, operator, value = '' } = TERM.exec(piece.text)?.groups ?? {};
  if (operator !== undefined) return undefined;
  const from = piece.from + not.length + (key === undefined ? 0 : key.length + 1);
  // The caret is still in the key, before the colon
  if (caret < from && key !== undefined)
    return { key: undefined, typed: key, from: piece.from + not.length, to: from };
  // Only what is before the caret is looked for, and all of it goes for what is chosen
  return {
    key,
    typed: unquoted(value.slice(0, Math.max(0, caret - from))),
    from,
    to: piece.to,
  };
}

/** The query with what was chosen in the place of what was typed, and where the caret goes. */
export function filledIn(
  text: string,
  { key, from, to }: QueryAsk,
  chosen: string,
): { text: string; caret: number } {
  const after = text.slice(to);
  const word = key === undefined ? `${chosen}:` : quoted(chosen);
  // After a value the next one can be typed at once. After a key comes its value
  const space = key !== undefined && !after.startsWith(' ') ? ' ' : '';
  const caret = from + word.length + (key === undefined ? 0 : 1);
  return { text: `${text.slice(0, from)}${word}${space}${after}`, caret };
}
