/** Words that are not in the list yet, how many can be chosen, and how long a text may be. */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import {
  activeText,
  get,
  input,
  open,
  press,
  standInForPopovers,
  titles,
  type,
} from '../../../../tests/support/chooseLists';
import { flush, setupDom } from '../../../../tests/support/dom';
import type { ComponentChildren } from '../../../../tests/support/preact';
import type { ListItem } from '../../src/jsx/index';

setupDom();
const { jsx, render } = await import('../../../../tests/support/preact');
const { useState } = await import('#jsx');
const ui = await import('../../src/jsx/index');

beforeEach(standInForPopovers);
afterEach(() => render(null, document.body));
const draw = async (view: ComponentChildren): Promise<void> => {
  render(view, document.body);
  await flush(60);
};
const TAGS: ListItem[] = [
  { id: 'music', title: 'Music' },
  { id: 'musical', title: 'Musical' },
  { id: 'old', title: 'Old', disabled: true },
];
const said = (): string | null => get('[role="status"]').textContent;

describe('adding what is not in the list', () => {
  const drawTags = async (more: Partial<Parameters<typeof ui.MultiSelect>[0]> = {}) => {
    const onCreate = mock((text: string): ListItem | undefined => ({ id: text, title: text }));
    const onChange = mock();
    const App = () => {
      const [value, setValue] = useState<readonly ListItem[]>([]);
      return jsx(ui.MultiSelect, {
        'aria-label': 'Tags',
        items: TAGS,
        onCreate,
        value,
        onChange: (next: ListItem[]) => {
          onChange(next.map(({ id }) => id));
          setValue(next);
        },
        ...more,
      });
    };
    await draw(jsx(App, {}));
    return { onCreate, onChange };
  };

  test('Enter adds the words, and the list stays open for the next ones', async () => {
    const { onCreate, onChange } = await drawTags();
    await type(' jazz ');
    expect(titles()).toEqual(['Add “jazz”']);
    expect(said()).toBe('No results, Add “jazz”');
    // The eye sees the line, and needs no `No results` below it
    expect(document.querySelector('[class*="status"][aria-hidden]')).toBeNull();
    await press(input(), 'Enter');
    expect(onCreate.mock.calls).toEqual([['jazz']]);
    expect(onChange.mock.calls).toEqual([[['jazz']]]);
    expect(input().value).toBe('');
    expect(open.size).toBe(1);
  });

  test('a press on the line and the arrows do the same', async () => {
    const { onChange } = await drawTags();
    await type('mus');
    expect(titles()).toEqual(['Music', 'Musical', 'Add “mus”']);
    await press(input(), 'ArrowUp');
    expect(activeText(input())).toBe('Add “mus”');
    await press(input(), 'Enter');
    await type('rock');
    get('[role="option"]').click();
    await flush(60);
    expect(onChange.mock.calls).toEqual([[['mus']], [['mus', 'rock']]]);
  });

  test('what is there already is chosen, not made a second time, and stays chosen', async () => {
    const { onCreate, onChange } = await drawTags();
    await type('ＭＵＳＩＣ');
    expect(titles()).toEqual(['Music', 'Musical']);
    await press(input(), 'Enter');
    expect(onChange.mock.calls).toEqual([[['music']]]);
    await type('music');
    await press(input(), 'Enter');
    expect(input().value).toBe('');
    await type('jazz');
    await press(input(), 'Enter');
    await type('Jazz');
    expect(titles()).toEqual([]);
    await press(input(), 'Enter');
    expect(input().value).toBe('');
    await type('old');
    await press(input(), 'Enter');
    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls.at(-1)).toEqual([['music', 'jazz']]);
  });

  test('an id that is chosen already is not taken away by adding', async () => {
    const { onChange } = await drawTags({ onCreate: () => ({ id: 'music', title: 'Music' }) });
    await type('music');
    await press(input(), 'Enter');
    await type('the music');
    await press(input(), 'Enter');
    expect(onChange.mock.calls).toEqual([[['music']]]);
  });

  test('nothing given back: the app adds it itself', async () => {
    const { onChange } = await drawTags({ onCreate: () => undefined });
    await type('jazz');
    await press(input(), 'Enter');
    expect(onChange).not.toHaveBeenCalled();
    expect(input().value).toBe('');
  });

  test('not while the list is on its way, and Enter does not send the form then', async () => {
    const { onCreate } = await drawTags({ loading: true, onSearch: () => undefined });
    await type('jazz');
    expect(titles()).not.toContain('Add “jazz”');
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    input().dispatchEvent(enter);
    await flush(60);
    expect(enter.defaultPrevented).toBe(true);
    expect(onCreate).not.toHaveBeenCalled();
    expect(input().value).toBe('jazz');
  });

  test('a ComboBox takes the new one and closes', async () => {
    const onChange = mock();
    await draw(
      jsx(ui.ComboBox, {
        'aria-label': 'Genre',
        items: TAGS,
        onCreate: (text: string) => ({ id: `new-${text}`, title: text }),
        onChange,
        name: 'genre',
      }),
    );
    await type('jazz');
    await press(input(), 'Enter');
    expect(onChange.mock.calls).toEqual([[{ id: 'new-jazz', title: 'jazz' }]]);
    expect(input().value).toBe('jazz');
    expect(open.size).toBe(0);
    expect((get('input[name="genre"]') as HTMLInputElement).value).toBe('new-jazz');
  });
});

test('with max, the others are off until one is taken away', async () => {
  const onChange = mock();
  await draw(
    jsx(ui.MultiSelect, {
      'aria-label': 'Tags',
      items: TAGS,
      defaultValue: TAGS.slice(0, 1),
      max: 1,
      onCreate: (text: string) => ({ id: text, title: text }),
      onChange,
    }),
  );
  await press(input(), 'ArrowDown');
  const off = () =>
    [...document.querySelectorAll('[role="option"][aria-disabled]')].map((el) => el.textContent);
  expect(off()).toEqual(['Musical', 'Old']);
  expect(said()).toBe('No more than 1 can be chosen');
  expect(get('[class*="status"][aria-hidden]').textContent).toBe('No more than 1 can be chosen');
  await type('jazz');
  expect(titles()).toEqual([]);
  await press(input(), 'Enter');
  await type('');
  await press(input(), 'ArrowDown', 'Enter');
  expect(onChange.mock.calls).toEqual([[[]]]);
  expect(off()).toEqual(['Old']);
});

describe('how long a text may be', () => {
  const area = (): HTMLTextAreaElement => get('textarea') as HTMLTextAreaElement;
  const write = async (text: string): Promise<void> => {
    area().value = text;
    area().dispatchEvent(new Event('input', { bubbles: true }));
    await flush(60);
  };
  const count = (): string | null => get('[class*="count"] [aria-hidden]').textContent;
  const described = (): string =>
    (area().getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.querySelector(`[id="${id}"]`)?.textContent ?? `no ${id}`)
      .join('|');

  test('the count goes with the text, and too much of it stops the form', async () => {
    await draw(
      jsx('form', {
        children: jsx(ui.FormField, {
          label: 'About you',
          hint: 'Everybody sees it.',
          limit: 5,
          children: (control) => jsx(ui.TextArea, { ...control, defaultValue: 'abc' }),
        }),
      }),
    );
    expect(count()).toBe('3 / 5');
    expect(described()).toBe('Everybody sees it.|Up to 5 characters');
    await write('abcdef');
    expect(count()).toBe('6 / 5');
    expect(area().value).toBe('abcdef');
    expect(area().getAttribute('aria-invalid')).toBe('true');
    expect(described()).toContain('Too long. Use up to 5 characters.');
    expect(area().checkValidity()).toBe(false);
    await write('abcde');
    expect(area().checkValidity()).toBe(true);
    expect(area().hasAttribute('aria-invalid')).toBe(false);
    (get('form') as HTMLFormElement).reset();
    await flush(60);
    expect(count()).toBe(`${String(area().value.length)} / 5`);
  });

  test('a text that the app puts in is counted, and its own error is the one that shows', async () => {
    const view = (value: string, error?: string) =>
      jsx(ui.FormField, {
        label: 'Name',
        limit: 3,
        error,
        children: (control) => jsx(ui.TextArea, { ...control, value, onChange: () => undefined }),
      });
    await draw(view('ab'));
    expect(count()).toBe('2 / 3');
    await draw(view('abcd', 'It is taken.'));
    expect(count()).toBe('4 / 3');
    expect(get('[aria-live]').textContent).toBe('It is taken.');
    await draw(view(''));
    expect(count()).toBe('0 / 3');
    expect(get('[aria-live]').textContent).toBe('');
  });
});
