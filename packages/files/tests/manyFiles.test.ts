/** A folder with a thousand files: what is done to one draws that one. */
import { describe, expect, test } from 'bun:test';

import { setupDom } from '../../../tests/support/dom';
import { countDrawn } from '../../../tests/support/drawn';
import { one } from '../../../tests/support/stage';
import { chosen, forFile, key, order, row, setupFiles, show } from './fileList';

setupDom();
setupFiles();

const MANY = 1000;
const items = Array.from({ length: MANY }, (_, i) => ({
  id: `<${i}>`,
  name: `File ${i}.png`,
  size: i,
  modified: '2026-12-19',
}));
const pressBox = (id: string) => () => row(id).querySelector('input')?.click();

describe.each(['list', 'tiles'] as const)('as %s', (view) => {
  test('choosing one draws that one, and the choice counts on the one before', async () => {
    await show({ items, view });
    // Each file is looked at, and what is in it is not: that is many times as much
    expect(await countDrawn(pressBox('<3>'))).toBeLessThan(MANY * 3);
    await countDrawn(pressBox('<5>'));
    await countDrawn(pressBox('<3>'));
    expect(chosen()).toBe('<5>');
  });
  test('a file that changes shows, also when the app changes it in place', async () => {
    const some = items.slice(0, 3).map(({ id, name }) => ({ id, name }));
    await show({ items: some, view });
    Object.assign(some[1] ?? {}, { name: 'New.png' });
    await show({ items: some, view });
    expect(row('<1>').textContent).toContain('New.png');
  });
  test('a file that was kept is opened with what the app does now', async () => {
    const [first, now] = [forFile(), forFile()];
    await show({ items: items.slice(0, 3), view, onOpen: first });
    await show({ items: items.slice(0, 3), view, onOpen: now });
    await key(row('<1>'), 'Enter');
    expect(first).not.toHaveBeenCalled();
    expect(now.mock.calls.map(([file]) => file.id)).toEqual(['<1>']);
  });
});

test('files that were kept go to their place when the order changes', async () => {
  await show({ items: items.slice(0, 3) });
  await countDrawn(() => one('[role="columnheader"] button').click());
  expect(order()).toBe('<2><1><0>');
  await countDrawn(() => one('[role="columnheader"] button').click());
  expect(order()).toBe('<0><1><2>');
});
