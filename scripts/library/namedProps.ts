/** The names of the props in the errors of TypeScript. */

/** A comment, a text, an arrow, whose end is no bracket, or a letter. */
const TOKENS = /\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|=>|[\s\S]/gu;
const DEPTH: Readonly<Record<string, number>> = {
  '{': 1,
  '(': 1,
  '[': 1,
  '<': 1,
  '}': -1,
  ')': -1,
  ']': -1,
  '>': -1,
};

/** Its members depend on the element, and an interface has to know them. */
const DEPENDS = 'SafeProps';

/** The parts of a text between `mark`, where that is in no bracket, text or comment. */
function partsAt(text: string, mark: string): string[] {
  let depth = 0;
  const marks = [...text.matchAll(TOKENS)].flatMap(({ 0: token, index }) => {
    if (depth === 0 && token === mark) return [index];
    depth += DEPTH[token] ?? 0;
    return [];
  });
  return [-1, ...marks].map((at, i) => text.slice(at + 1, marks[i]));
}

/** Whether one of the types that it is made of is an `or`, which an interface cannot be. */
const hasChoice = (type: string): boolean =>
  partsAt(type, '&').some((part) => {
    const inside = /^\s*\((?<inside>[\s\S]*)\)\s*$/u.exec(part)?.groups?.['inside'] ?? part;
    return partsAt(inside, '|').length > 1;
  });

/**
 * Writes `export type DialogProps = Base & { … };` as an interface. With a wrong prop, TypeScript then says
 * that it `does not exist on type 'DialogProps'`, in place of all that the type is made of. The sources
 * have types alone, as our lint asks for.
 */
export function namedProps(dts: string): string {
  return dts
    .split(/^(?=export type \w+Props\b)/mu)
    .map((piece) => {
      const found = /^export type (?<name>\w+Props)(?<rest>[\s\S]*)$/u.exec(piece)?.groups;
      if (found === undefined) return piece;
      const { name = '', rest = '' } = found;
      const [statement = ''] = partsAt(rest, ';');
      const [params = '', ...type] = partsAt(statement, '=');
      const body = type.join('=');
      if (name === DEPENDS || body === '' || hasChoice(body)) return piece;
      const list = params.trim().slice(1, -1);
      const names = partsAt(list, ',').map((param) => /\w+/u.exec(param)?.[0] ?? '');
      const given = list === '' ? '' : `<${names.join(', ')}>`;
      const own = `${name}Parts`;
      return [
        `export interface ${name}${params.trim()} extends ${own}${given} {}`,
        `type ${own}${statement};${rest.slice(statement.length + 1)}`,
      ].join('\n');
    })
    .join('');
}
