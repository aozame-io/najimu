/** The looks are really different from each other, and the code to copy is the look on the screen. */
import { describe, expect, test } from 'bun:test';

import { APPS } from '../shared/apps';
import { codeFor } from '../shared/code';
import { LOOK_IDS, LOOKS } from '../shared/looks';

describe('the looks', () => {
  test('should each be the look of one app', () => {
    expect(APPS.map(({ look }) => look).toSorted()).toEqual(LOOK_IDS.toSorted());
  });

  test('should differ in more than the color', () => {
    const shapes = LOOK_IDS.map((id) => {
      const { radius, controlHeight, fontSize, space } = LOOKS[id].tokens;
      return [radius, controlHeight, fontSize, space].join(' ');
    });
    expect(new Set(shapes).size).toBe(LOOK_IDS.length);
  });

  test('should have both frameworks and the server among the apps', () => {
    expect(new Set(APPS.map(({ framework }) => framework))).toEqual(
      new Set(['React', 'Preact', 'hono/jsx']),
    );
  });
});

describe('codeFor', () => {
  test.each(LOOK_IDS)('should run, and give the look back: %s', async (id) => {
    const [data = ''] = codeFor(LOOKS[id]).split('<UiProvider');
    const code = encodeURIComponent(`${data}export { tokens };`);
    const made: unknown = await import(`data:text/javascript,${code}`);
    expect(made).toMatchObject({ tokens: LOOKS[id].tokens });
  });
});
