/** The catalog around the components (.soroe/looks.ts) and the components themselves have the same colors */
import { expect, test } from 'bun:test';
import { join } from 'node:path';

import { resolveToken, tokensOf } from '../../../packages/theme/readTokens';
import { LOOKS } from '../.soroe/looks';

const tokens = join(import.meta.dir, '../../../packages/theme/src/tokens');
const [base, purpose] = await Promise.all(
  ['base.css', 'purpose.css'].map((file) => Bun.file(join(tokens, file)).text()),
);

test.each(['light', 'dark'] as const)('the catalog is drawn in the %s tokens', (theme) => {
  const all = tokensOf(`${base}${purpose}`, theme);
  const look = LOOKS[theme];
  const pairs = {
    '--najimu-bg': look.appBg,
    '--najimu-surface': look.appContentBg.replace('#ffffff', '#fff'),
    '--najimu-surface-hover': look.appHoverBg,
    '--najimu-border': look.appBorderColor,
    '--najimu-input-border': look.inputBorder,
    '--najimu-text': look.textColor,
    '--najimu-text-muted': look.textMutedColor,
    '--najimu-accent': look.colorSecondary,
    '--najimu-on-accent': look.textInverseColor.replace('#ffffff', '#fff'),
  };
  const expected = Object.keys(pairs).map((name) => [name, resolveToken(all, name)]);
  expect(Object.entries(pairs)).toEqual(expected as [string, string][]);
});
