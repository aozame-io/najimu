/** `loading`, `error` and `onRetry` in the tree, the field with a tree, the board and the schedule. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import type { BoardProps } from '../../packages/dashboard/src/index';
import type { TreeItem, TreeProps } from '../../packages/ui/src/jsx/index';
import { flush, setupDom } from '../support/dom';
import { all, clear, draw, one } from '../support/stage';

setupDom();
const ui = {
  ...(await import('../../packages/ui/src/jsx/index')),
  ...(await import('../../packages/dashboard/src/index')),
};

afterEach(clear);
const texts = (selector: string): (string | null)[] => all(selector).map((el) => el.textContent);
const retry = (): HTMLElement => {
  const found = all('button').find((b) => b.textContent === 'Try again');
  if (found === undefined) throw new Error('no button to try again');
  return found;
};
type Card = { id: string; title: string; column: string };
const FILES = [{ id: 'docs', title: 'Docs', children: [{ id: 'a', title: 'a.md' }] }];

describe('a tree', () => {
  const tree = { label: 'Files', expanded: [], empty: 'No files yet' };
  test('with no items shows `empty`, or the line in its place while loading or failed', async () => {
    draw<TreeProps>(ui.Tree<TreeItem>, { ...tree, items: [] });
    await flush(60);
    expect(document.body.textContent).toContain('No files yet');
    expect(one('[role="tree"]').hasAttribute('aria-busy')).toBe(false);
    clear();
    draw<TreeProps>(ui.Tree<TreeItem>, { ...tree, items: [], loading: true });
    await flush(60);
    expect(document.body.textContent).not.toContain('No files yet');
    expect(one('[role="tree"]').getAttribute('aria-busy')).toBe('true');
    expect(texts('[role="status"]')).toEqual(['Loading']);
    expect(one('.najimu-load').classList.contains('is-block')).toBe(true);
  });
  test('keeps its items while it failed, with the line after the tree and a way to try again', async () => {
    const onRetry = mock((): void => undefined);
    draw<TreeProps>(ui.Tree<TreeItem>, {
      ...tree,
      items: FILES,
      error: 'The files could not be loaded.',
      onRetry,
    });
    await flush(60);
    expect(texts('[role="treeitem"]')).toEqual(['Docs']);
    expect(one('.najimu-load').closest('[role="tree"]')).toBeNull();
    retry().click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

test('a field with a tree shows the line in its list, and says it only while open', async () => {
  const field = { placeholder: 'Choose a folder', value: undefined, onChange: mock() };
  draw(ui.TreeSelect, { ...field, items: [], loading: 'Loading the folders' });
  await flush(60);
  expect(one('[popover] .najimu-load').textContent).toBe('Loading the folders');
  expect(one('[role="tree"]').getAttribute('aria-busy')).toBe('true');
  expect(one('[role="status"]').textContent).toBe('');
});

describe('a board', () => {
  const COLUMNS = [
    { id: 'todo', title: 'To do' },
    { id: 'done', title: 'Done' },
  ];
  const board = { label: 'Tasks', columns: COLUMNS, onMove: mock() };
  const CARDS = [{ id: 'a', title: 'Milk', column: 'todo' }];
  test('with no card yet, each column shows the shape of one, and the words are said once', async () => {
    draw<BoardProps<Card>>(ui.Board<Card>, { ...board, items: [], loading: true });
    await flush(60);
    expect(all('.is-coming').map((el) => el.getAttribute('aria-hidden'))).toEqual(['true', 'true']);
    expect(all('.najimu-load')).toEqual([]);
    expect(one('.najimu-board').getAttribute('aria-busy')).toBe('true');
    expect(texts('[role="status"]')).toEqual(['Loading']);
  });
  test('with cards, they stay and a line follows the board', async () => {
    draw<BoardProps<Card>>(ui.Board<Card>, {
      ...board,
      items: CARDS,
      loading: 'Loading more tasks',
    });
    await flush(60);
    expect(all('.is-coming')).toEqual([]);
    expect(one('.najimu-load').textContent).toBe('Loading more tasks');
    expect(all('.najimu-card')).toHaveLength(1);
  });
  test('an error shows with a way to try again, also with no card', async () => {
    const onRetry = mock((): void => undefined);
    draw<BoardProps<Card>>(ui.Board<Card>, {
      ...board,
      items: [],
      error: 'The tasks could not be loaded.',
      onRetry,
    });
    await flush(60);
    expect(all('.is-coming')).toEqual([]);
    expect(texts('[role="status"]')).toEqual(['The tasks could not be loaded.']);
    retry().click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('a schedule', () => {
  const schedule = {
    label: 'Mine',
    events: [],
    day: '2026-12-22',
    view: 'week' as const,
    today: '2026-12-22',
    locale: 'en-US',
    onDayChange: mock(),
  };
  test('while loading, the words stand beside the title, so that the days do not move', async () => {
    draw(ui.Schedule, { ...schedule, loading: true });
    await flush(60);
    const line = one('.najimu-load');
    expect(line.classList.contains('is-inline')).toBe(true);
    expect(line.parentElement).toBe(one('.najimu-bar'));
    expect(one('.najimu-scroll').getAttribute('aria-busy')).toBe('true');
    expect(texts('[role="status"]')).toContain('Loading');
  });
  test('an error is a line of its own above the days, with a way to try again', async () => {
    const onRetry = mock((): void => undefined);
    draw(ui.Schedule, { ...schedule, error: 'The events could not be loaded.', onRetry });
    await flush(60);
    expect(one('.najimu-load').nextElementSibling).toBe(one('.najimu-scroll'));
    expect(one('.najimu-scroll').hasAttribute('aria-busy')).toBe(false);
    retry().click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
  test('with neither, nothing is added', async () => {
    draw(ui.Schedule, schedule);
    await flush(60);
    expect(all('.najimu-load')).toEqual([]);
    expect(all('[role="status"]')).toEqual([]);
    clear();
    // An app that will load says so from the start: the place for the words is there before them
    draw(ui.Schedule, { ...schedule, loading: false });
    await flush(60);
    expect(texts('[role="status"]')).toEqual(['']);
  });
});
