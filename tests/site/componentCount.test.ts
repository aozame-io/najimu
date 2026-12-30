/** トップページに出す部品の数（apps/site/componentCount.ts） */
import { expect, test } from 'bun:test';

import { componentNames, saidCount } from '../../apps/site/componentCount';

test('部品は、使う人から見て 1 つのものを 1 回だけ数える', async () => {
  const names = await componentNames();
  expect(names).toEqual([...new Set(names)]);
  // どのパッケージの部品も入る
  expect(names).toContainValues(['Button', 'Dialog', 'BarChart', 'WorldMap', 'PdfViewer', 'Chat']);
  // 組み立てのための部品、見本の画面、部品でないページは入らない
  ['TabList', 'DialogActions', 'IconButton', 'UiProvider', 'Sign in', 'Icons'].forEach((name) => {
    expect(names).not.toContain(name);
  });
  expect(saidCount(names.length)).toBeGreaterThanOrEqual(170);
});

test('「超える」と言える、10 きざみの数にする', () => {
  expect([169, 170, 171, 180, 181].map(saidCount)).toEqual([160, 160, 170, 170, 180]);
});
