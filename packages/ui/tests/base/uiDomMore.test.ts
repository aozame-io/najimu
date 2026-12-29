/** Tabs, tables, details, files and colors of `@najimu/ui/dom`: what they do. Their HTML is in uiDomSame.test.ts. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { setupDom } from '../../../../tests/dom';

setupDom();

const {
  colorField,
  colorInput,
  colorSample,
  colorSwatches,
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
} = await import('../../dom/index');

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
const type = (field: HTMLInputElement, text: string): void => {
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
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

describe('colors', () => {
  const swatches = [
    { value: '#ff0000', title: 'Red' },
    { value: 'rgb(0 255 0)', title: 'Green' },
    { value: 'tomato', title: 'Tomato' },
  ];
  const checked = (): string[] => all('[aria-checked="true"]').map((el) => el.title);

  test('what is typed is told as a code when it is a whole color', () => {
    const onChange = mock<(value: string) => void>();
    put(colorInput({ label: 'Color code', value: '#112233', onChange }));
    const field = find(HTMLInputElement, 'input');
    type(field, '#abc');
    type(field, '#abcd');
    expect(onChange).not.toHaveBeenCalled();
    type(field, '#abcdef');
    type(field, 'rgb(171 205 239)');
    expect(onChange.mock.calls).toEqual([['#abcdef']]);
    type(field, '#fff');
    field.dispatchEvent(new Event('blur'));
    expect([onChange.mock.lastCall, field.value]).toEqual([['#ffffff'], '#ffffff']);
  });

  test('what is no color is marked, and the one from before comes back', () => {
    const onChange = mock<(value: string) => void>();
    put(colorInput({ label: 'Color code', value: '#112233', format: 'rgb', onChange }));
    const field = find(HTMLInputElement, 'input');
    expect(field.value).toBe('rgb(17 34 51)');
    type(field, 'nothing');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    field.dispatchEvent(new Event('blur'));
    expect([field.value, field.hasAttribute('aria-invalid')]).toEqual(['rgb(17 34 51)', false]);
    expect(onChange).not.toHaveBeenCalled();
  });

  test('without a color the field is empty, and a name that it cannot read stays as it is', () => {
    const written = (value?: string): string | undefined =>
      colorInput({ label: 'Color code', value, onChange: () => undefined }).querySelector('input')
        ?.value;
    expect([written(), written('tomato')]).toEqual(['', 'tomato']);
  });

  test('the swatches take a press and the arrows, and mark what was taken', () => {
    const onChange = mock<(value: string) => void>();
    put(colorSwatches({ label: 'Brand', swatches, value: '#00ff00', onChange }));
    expect(checked()).toEqual(['Green']);
    find(HTMLElement, '[title="Red"]').click();
    find(HTMLElement, '[title="Red"]').focus();
    press('ArrowLeft');
    expect([checked(), document.activeElement?.getAttribute('title')]).toEqual([
      ['Tomato'],
      'Tomato',
    ]);
    press('a');
    find(HTMLElement, '[title="Tomato"]').click();
    expect(onChange.mock.calls.flat()).toEqual(['#ff0000', 'tomato']);
    expect(all('[role="radio"]').map((el) => el.tabIndex)).toEqual([-1, -1, 0]);
    expect(all('svg')).toHaveLength(1);
  });

  test('a sample says its color, or what it is given to say', () => {
    const onlyCode = colorSample({ value: 'rgb(255 0 0)' });
    const both = colorSample({ value: '#ff0000', before: '#00ff00', label: 'New color' });
    expect([onlyCode.getAttribute('aria-label'), onlyCode.childElementCount]).toEqual([
      '#ff0000',
      1,
    ]);
    expect([both.getAttribute('aria-label'), both.childElementCount]).toEqual(['New color', 2]);
  });

  test('in the whole field each part shows what was chosen in another', () => {
    const onChange = mock<(value: string) => void>();
    put(
      colorField({
        id: 'color',
        label: 'Label color',
        pickerLabel: 'Pick the label color',
        swatches,
        value: '#11223380',
        onChange,
      }),
    );
    const picker = find(HTMLInputElement, '[type="color"]');
    const field = find(HTMLInputElement, '#color');
    expect([picker.value, field.value, checked()]).toEqual(['#112233', '#11223380', []]);
    // The picker knows nothing of what shows through: that stays
    type(picker, '#445566');
    expect(field.value).toBe('#44556680');
    type(field, '#ff0000');
    expect([picker.value, checked()]).toEqual(['#ff0000', ['Red']]);
    find(HTMLElement, '[title="Green"]').click();
    expect([picker.value, field.value]).toEqual(['#00ff00', '#00ff00']);
    expect(onChange.mock.calls.flat()).toEqual(['#44556680', '#ff0000', '#00ff00']);
  });

  test('without colors to take there is no empty group', () => {
    put(colorField({ label: 'Color', pickerLabel: 'Pick', onChange: () => undefined }));
    expect(all('[role="radiogroup"]')).toEqual([]);
    expect(find(HTMLInputElement, '[type="color"]').value).toBe('#000000');
  });
});
