/** The look that is shown, as the code an app needs for it. */
import { variablesOf, type LookData } from './looks';

const entriesOf = (of: object): [string, unknown][] => Object.entries(of);

const list = (of: object): string =>
  entriesOf(of)
    .map(([key, value]) => {
      const name = /^\w+$/u.test(key) ? key : `'${key}'`;
      const text =
        typeof value === 'object' && value !== null
          ? `{ ${Object.entries(value)
              .map(([theme, color]) => `${theme}: '${String(color)}'`)
              .join(', ')} }`
          : typeof value === 'number'
            ? String(value)
            : `'${String(value)}'`;
      return `  ${name}: ${text},`;
    })
    .join('\n');

export const codeFor = (look: LookData): string => `const tokens = {
${list(look.tokens)}
};
const variables = {
${list(variablesOf(look))}
};

<UiProvider tokens={tokens}>
  <div style={variables}>…</div>
</UiProvider>`;
