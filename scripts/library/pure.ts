/**
 * Lets the bundler of an app drop what the app does not use. A function goes by itself, but a value that is
 * worked out when the file loads stays: `const WORDS = { ...a, ...b }` could run code of `a`. `markPure` says
 * that it does not, so that no source has to think of it. A call whose value nothing in the file names stays:
 * it may be there for what it does.
 */
import { type Expression, type Node, parse, type Statement, visitorKeys } from 'oxc-parser';

const isNode = (value: unknown): value is Node =>
  typeof value === 'object' && value !== null && 'type' in value;
const childrenOf = (node: Node): Node[] =>
  (visitorKeys[node.type] ?? [])
    .flatMap((key): unknown[] => [Reflect.get(node, key)].flat())
    .filter(isNode);
const isFunction = ({ type }: Node): boolean =>
  type === 'ArrowFunctionExpression' || type === 'FunctionExpression';
/** Whether it is there, or in it and not in a function: that runs later. */
const has = (node: Node, types: readonly Node['type'][]): boolean =>
  types.includes(node.type) ||
  (!isFunction(node) && childrenOf(node).some((one) => has(one, types)));

/** Whether every bundler sees by itself that the value can go. */
function isSeen(node: Node, js: string): boolean {
  if (isFunction(node) || node.type === 'Literal' || node.type === 'Identifier') return true;
  if (node.type === 'TemplateLiteral') return node.expressions.length === 0;
  if (node.type === 'Property') return !node.computed && isSeen(node.value, js);
  if (node.type === 'CallExpression' || node.type === 'NewExpression')
    return (
      /\/\*\s*[#@]__PURE__\s*\*\/\s*$/u.test(js.slice(0, node.start)) &&
      node.arguments.every((one) => isSeen(one, js))
    );
  const isPlain =
    node.type === 'ArrayExpression' ||
    node.type === 'ObjectExpression' ||
    node.type === 'ParenthesizedExpression';
  return isPlain && childrenOf(node).every((one) => isSeen(one, js));
}

/** The names that are written in the script, once for each time. */
const namesIn = (node: Node): string[] => [
  ...(node.type === 'Identifier' ? [node.name] : []),
  ...childrenOf(node).flatMap(namesIn),
];

/** The values with a name at the top of the script, and whether something there or outside uses the name. */
function valuesOf(body: readonly (Statement | Node)[]): { value: Expression; isUsed: boolean }[] {
  const counts = new Map<string, number>();
  body.flatMap(namesIn).forEach((name) => {
    counts.set(name, (counts.get(name) ?? 0) + 1);
  });
  return body.flatMap((statement) => {
    const isExported = statement.type === 'ExportNamedDeclaration';
    const declared = isExported ? statement.declaration : statement;
    if (declared?.type !== 'VariableDeclaration') return [];
    return declared.declarations.flatMap(({ id, init }) =>
      id.type !== 'Identifier' || init === null
        ? []
        : [{ value: init, isUsed: isExported || (counts.get(id.name) ?? 0) > 1 }],
    );
  });
}

/** The script with each value at its top marked as one that can go when nothing uses it. */
export async function markPure(js: string): Promise<string> {
  const { program, errors } = await parse('script.js', js);
  if (errors.length > 0) throw new Error(`cannot read a built script: ${errors[0]?.message ?? ''}`);
  return (
    valuesOf(program.body)
      .filter(
        ({ value, isUsed }) =>
          (isUsed ||
            !has(value, ['CallExpression', 'NewExpression', 'TaggedTemplateExpression'])) &&
          !isSeen(value, js) &&
          // A class keeps its name, and `await` its place
          !has(value, ['ClassExpression', 'AwaitExpression']),
      )
      // From the end, so that the places before stay right
      .reduceRight(
        (text, { value: { start, end } }) =>
          `${text.slice(0, start)}/* @__PURE__ */(()=>(${text.slice(start, end)}))()${text.slice(end)}`,
        js,
      )
  );
}
