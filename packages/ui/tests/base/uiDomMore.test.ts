/** Tabs, tables, details and files of `@najimu/ui/dom`: what they do. Their HTML is in uiDomSame.test.ts. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { setupDom } from '../../../../tests/support/dom';

setupDom();

const {
  disclosure,
  buttonLink,
  fileField,
  iconButton,
  toolLink,
  h,
  selectTab,
  tab,
  tableSection,
  tabList,
} = await import('../../src/dom/index');

const put = <El extends HTMLElement>(el: El): El => {
  document.body.append(el);
  return el;
};
const find = <El extends HTMLElement>(kind: new () => El, selector: string): El => {
  const el = document.querySelector(selector);
  if (!(el instanceof kind)) throw new Error(`no ${selector}`);
  return el;
};
const all = (selector: string): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>(selector),
];
const press = (key: string): void => {
  document.activeElement?.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('tabs', () => {
  const row = (onClick: (name: string) => void): HTMLButtonElement[] => {
    const tabs = ['a', 'b', 'c'].map((name) => {
      const el = tab(
        {
          selected: name === 'a',
          disabled: name === 'b',
          onClick: () => {
            selectTab(el);
            onClick(name);
          },
        },
        name,
      );
      return el;
    });
    put(tabList({ 'aria-label': 'Views' }, ...tabs));
    return tabs;
  };
  const said = (): (string | null)[] =>
    all('[role="tab"]').map((t) => t.getAttribute('aria-selected'));

  test('a press chooses one, and only that one takes the Tab key', () => {
    const onClick = mock<(name: string) => void>();
    const c = row(onClick).at(-1);
    expect(said()).toEqual(['true', 'false', 'false']);
    c?.click();
    expect(said()).toEqual(['false', 'false', 'true']);
    expect(all('[role="tab"]').map((t) => t.tabIndex)).toEqual([-1, -1, 0]);
    expect(all('.is-active')).toEqual(c === undefined ? [] : [c]);
    expect(onClick.mock.calls).toEqual([['c']]);
  });

  test('the arrows, Home and End choose too, and pass one that is disabled', () => {
    const onClick = mock<(name: string) => void>();
    row(onClick)[0]?.focus();
    ['ArrowRight', 'ArrowRight', 'End', 'Home', 'ArrowLeft'].forEach(press);
    expect(onClick.mock.calls.flat()).toEqual(['c', 'a', 'c', 'a', 'c']);
    expect(document.activeElement?.textContent).toBe('c');
  });

  test('later it is the same element as one that was selected from the start', () => {
    const tabs = row(() => undefined);
    const [a, c] = [tabs[0], tabs.at(-1)];
    c?.click();
    const outside = (el: Element | undefined): unknown =>
      Object.fromEntries([...(el?.attributes ?? [])].map(({ name, value }) => [name, value]));
    expect(outside(c)).toEqual(outside(tab({ selected: true })));
    expect(outside(a)).toEqual(outside(tab({ selected: false })));
  });

  test('one that is in no row is left as it is', () => {
    const alone = put(tab({ selected: false }));
    selectTab(alone);
    expect(alone.getAttribute('aria-selected')).toBe('false');
  });
});

describe('details', () => {
  test('the title may be elements, and what opens it is told', () => {
    const onToggle = mock<(event: Event) => void>();
    const title = [h('b', null, 'More'), ' about it'];
    const details = put(disclosure({ title, onToggle, 'data-kind': 'help' }, 'text'));
    details.dispatchEvent(new Event('toggle'));
    expect(find(HTMLElement, 'summary > span').innerHTML).toBe('<b>More</b> about it');
    expect([details.dataset['kind'], onToggle.mock.calls.length]).toEqual(['help', 1]);
  });
  test('with a heading, they say whether they are open', () => {
    const details = put(disclosure({ title: 'More', level: 3, name: 'one' }, 'text'));
    const summary = find(HTMLElement, 'summary');
    expect([summary.querySelector('h3')?.textContent, details.getAttribute('name')]).toEqual([
      'More',
      'one',
    ]);
    expect(summary.getAttribute('aria-expanded')).toBe('false');
    details.open = true;
    details.dispatchEvent(new Event('toggle'));
    expect(summary.getAttribute('aria-expanded')).toBe('true');
  });
  test('without one, the browser says it', () => {
    put(disclosure({ title: 'More', open: true }, 'text'));
    expect(find(HTMLDetailsElement, 'details').open).toBe(true);
    expect(find(HTMLElement, 'summary').hasAttribute('aria-expanded')).toBe(false);
  });
});

test('a section of a table goes across all columns and names its rows', () => {
  put(h('table', null, h('tbody', null, tableSection({ columns: 4, id: 'looks' }, 'Looks'))));
  const cell = find(HTMLTableCellElement, '#looks > th');
  expect([cell.colSpan, cell.scope]).toEqual([4, 'rowgroup']);
});

test('a field for files stays one, and takes what HTML has for it', () => {
  const field = fileField({ type: 'text', accept: 'image/*', multiple: true, class: 'own' });
  expect([field.type, field.accept, field.multiple]).toEqual(['file', 'image/*', true]);
  expect(field.className).toMatch(/ own$/u);
});

test('a link never runs a script, and keeps any other address', () => {
  const icon = { svg: '<path d="M2 2h4"/>' };
  const links = (href: string): (string | null)[] =>
    [buttonLink({ href }, 'Go'), toolLink({ href, icon, label: 'Go' })].map((el) =>
      el.getAttribute('href'),
    );
  expect(links('java\tscript:alert(1)')).toEqual([null, null]);
  expect(links('../docs?q=1#top')).toEqual(['../docs?q=1#top', '../docs?q=1#top']);
});

test('a button with an icon has a name, and says whether it is on only when it can be', () => {
  const onClick = mock<() => void>();
  const make = (pressed?: boolean): HTMLButtonElement =>
    iconButton({ icon: { svg: '<path d="M2 2h4"/>' }, label: 'Pin', pressed, onClick });
  expect([undefined, true, false].map((on) => make(on).getAttribute('aria-pressed'))).toEqual([
    null,
    'true',
    'false',
  ]);
  const el = put(make());
  el.click();
  expect([el.title, el.type, onClick.mock.calls.length]).toEqual(['Pin', 'button', 1]);
});
