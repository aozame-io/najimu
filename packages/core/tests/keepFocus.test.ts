/** Where the focus goes when what it was on goes away. */
import { afterEach, expect, test } from 'bun:test';

import { h } from 'preact';

import { flush, setupDom } from '../../../tests/support/dom';
import { clear, draw, one } from '../../../tests/support/stage';

setupDom();
const { useKeptFocus } = await import('../src/keepFocus');
const { jsx } = await import('../../../tests/support/preact');

afterEach(clear);

function Row({ name, tools }: { name: string; tools?: string }) {
  return h(
    'li',
    { ref: useKeptFocus() },
    h('button', { id: name }, name),
    tools === undefined ? null : h('button', { id: tools }, tools),
  );
}
type Rows = { names: readonly string[]; tools?: string };
function List({ names, tools }: Rows) {
  return jsx('div', {
    children: [
      names.length === 0
        ? null
        : jsx(
            'ul',
            {
              children: names.map((name) =>
                jsx(Row, tools === undefined ? { name } : { name, tools }, name),
              ),
            },
            'list',
          ),
      jsx('input', { id: 'field' }, 'field'),
    ],
  });
}
/** Draws the rows, puts the focus on one, and takes rows away. Returns what has the focus then. */
async function after(from: Rows, focused: string, names: readonly string[]): Promise<string> {
  draw(List, from);
  one(`#${focused}`).focus();
  // What is put away is still on the page, as in a browser
  if (from.tools !== undefined) one(`#${from.tools}`).checkVisibility = (): boolean => false;
  draw(List, { ...from, names });
  await flush();
  return document.activeElement?.id ?? '';
}

test('goes to the row before, and from the first one to the row after', async () => {
  expect(await after({ names: ['a', 'b', 'c'] }, 'b', ['a', 'c'])).toBe('a');
  expect(await after({ names: ['a', 'b', 'c'] }, 'a', ['b', 'c'])).toBe('b');
});

test('goes on to what is after the list when that goes away too', async () => {
  expect(await after({ names: ['a'] }, 'a', [])).toBe('field');
});

test('not to a button that is put away', async () => {
  expect(await after({ names: ['a', 'b'], tools: 'hidden' }, 'b', ['a'])).toBe('a');
});

test('stays where the app has put it', async () => {
  draw(List, { names: ['a', 'b'] });
  one('#b').focus();
  one('#field').focus();
  draw(List, { names: ['a'] });
  await flush();
  expect(document.activeElement?.id).toBe('field');
});
