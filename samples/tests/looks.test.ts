/** The looks are really different from each other, and the code to copy is the look on the screen. */
import { describe, expect, test } from 'bun:test';

import { APPS } from '../shared/apps';
import { codeFor } from '../shared/code';
import { LOOK_IDS, LOOKS, variablesOf } from '../shared/looks';

describe('the looks', () => {
  test('should each be the look of one app', () => {
    expect(APPS.map(({ look }) => look).toSorted()).toEqual(LOOK_IDS.toSorted());
  });

  test('should differ in more than the color', () => {
    const shapes = LOOK_IDS.map((id) => {
      const { radius, controlHeight, fontSize } = LOOKS[id].tokens;
      return [radius, controlHeight, fontSize, LOOKS[id].space].join(' ');
    });
    expect(new Set(shapes).size).toBe(LOOK_IDS.length);
  });

  test('should have both frameworks and the server among the apps', () => {
    expect(new Set(APPS.map(({ framework }) => framework))).toEqual(
      new Set(['React', 'Preact', 'hono/jsx']),
    );
  });
});

describe('variablesOf', () => {
  test('should make the spaces and the headings follow the look', () => {
    const { console: dense, pop: wide } = LOOKS;
    expect(variablesOf(dense)).toMatchObject({
      '--najimu-space-m': '6px',
      '--najimu-text-2xl': '27px',
    });
    expect(variablesOf(wide)).toMatchObject({
      '--najimu-space-m': '10px',
      '--najimu-text-2xl': '38px',
    });
  });
});

describe('codeFor', () => {
  test.each(LOOK_IDS)('should run, and give the look back: %s', async (id) => {
    const [data = ''] = codeFor(LOOKS[id]).split('<UiProvider');
    const code = encodeURIComponent(`${data}export { tokens, variables };`);
    const made: unknown = await import(`data:text/javascript,${code}`);
    expect(made).toMatchObject({ tokens: LOOKS[id].tokens, variables: variablesOf(LOOKS[id]) });
  });
});
