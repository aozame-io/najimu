/** Each part of `@najimu/ui/dom` draws the same element as the component of the same name. */
import { expect, test } from 'bun:test';

import type { ComponentChildren } from 'preact';

import { setupDom } from '../../../../tests/support/dom';

setupDom();

const { jsx, render } = await import('../../../../tests/support/preact');
const dom = await import('../../src/dom/index');
const ui = await import('../../src/jsx/index');
const { SearchIcon, ArrowUpIcon } = await import('@najimu/icons');
const { search, arrowUp } = await import('@najimu/icons/drawings');
const { search: searchSolid } = await import('@najimu/icons/drawings/solid');

/** The components draw their own icons with `@najimu/icons`, which says the line in more attributes. */
const isOwnIcon = (el: Element): boolean =>
  el.localName === 'svg' && (el.getAttribute('class') ?? '').includes('najimu-icon');

/** An element with its attributes in one order, since that is no difference. */
const shape = (el: Element): unknown => ({
  tag: el.localName,
  attributes: Object.fromEntries(
    [...el.attributes]
      .filter(({ name }) => !isOwnIcon(el) || name === 'class' || name === 'viewBox')
      .map((a): [string, string] => [a.name, a.name === 'style' ? styleOf(a.value) : a.value])
      .toSorted(([a], [b]) => (a < b ? -1 : 1)),
  ),
  checked: el instanceof HTMLInputElement ? el.checked : undefined,
  children: [...el.childNodes].map((c) => (c instanceof Element ? shape(c) : c.textContent)),
});
const styleOf = (text: string): string => text.replaceAll(/\s|;$/gu, '');

const drawn = (view: ComponentChildren): Element => {
  const box = document.createElement('div');
  render(view, box);
  const [el, ...more] = box.children;
  if (el === undefined || more.length > 0) throw new Error('not one element');
  return el;
};

const children = 'text';
const none = (): void => undefined;
const svg = (): SVGSVGElement => document.createElementNS('http://www.w3.org/2000/svg', 'svg');
const picture = (): ReturnType<typeof jsx> => jsx('svg', {});
const label = 'Which';
const box = { type: 'radio', name: 'n', value: 'v', checked: true, onChange: none } as const;
const items = [
  { id: 'a', title: 'A', checked: true },
  { id: 'b', title: 'B', checked: false },
];
const swatches = [
  { value: '#0f7b4d', title: 'Green' },
  { value: '#ffffff', title: 'White' },
];
const list = {
  label: 'Theme',
  items: [
    { value: '', title: 'Reset' },
    { value: 'dark', title: 'Dark' },
  ],
  value: 'dark',
  onChange: none,
};

const pairs: Record<string, () => [ComponentChildren, Element][]> = {
  badges: () => [
    ...dom.TONES.map((tone): [ComponentChildren, Element] => [
      jsx(ui.Badge, { tone, children }),
      dom.badge({ tone }, children),
    ]),
    [jsx(ui.Dot, { tone: 'neutral' }), dom.dot()],
    [jsx(ui.Dot, { tone: 'success' }), dom.dot({ tone: 'success' })],
  ],
  buttons: () => [
    [jsx(ui.Button, { children }), dom.button({}, children)],
    [
      jsx(ui.Button, {
        tone: 'danger',
        emphasis: 'quiet',
        type: 'submit',
        className: 'own',
        children,
      }),
      dom.button({ tone: 'danger', emphasis: 'quiet', type: 'submit', class: 'own' }, children),
    ],
  ],
  smallButtons: () => [
    [jsx(ui.Button, { size: 's', children }), dom.button({ size: 's' }, children)],
    [
      jsx(ui.ButtonLink, { href: '/a', emphasis: 'strong', size: 'l', className: 'own', children }),
      dom.buttonLink({ href: '/a', emphasis: 'strong', size: 'l', class: 'own' }, children),
    ],
    ...[undefined, true, false].map((pressed): [ComponentChildren, Element] => [
      jsx(ui.IconButton, { icon: picture(), label, pressed, size: 's', className: 'own' }),
      dom.iconButton({ icon: svg(), label, pressed, size: 's', class: 'own' }),
    ]),
    [
      jsx(ui.ToolLink, { icon: picture(), label, href: '/a', target: '_blank' }),
      dom.toolLink({ icon: svg(), label, href: '/a', target: '_blank' }),
    ],
  ],
  addresses: () =>
    [
      'https://example.com/?a=javascript:b',
      '#javascript:',
      'mailto:a@example.com',
      ' javascript:alert(1)',
      // oxlint-disable-next-line no-script-url -- what a link must not take
      'JavaScript:alert(1)',
      'java\nscript:alert(1)',
      '\u0001javascript:alert(1)',
    ].flatMap((href): [ComponentChildren, Element][] => [
      [jsx(ui.ButtonLink, { href, children }), dom.buttonLink({ href }, children)],
      [
        jsx(ui.ToolLink, { icon: picture(), label, href }),
        dom.toolLink({ icon: svg(), label, href }),
      ],
    ]),
  feedback: () => [
    [jsx(ui.Empty, { children }), dom.empty({}, children)],
    [
      jsx(ui.Empty, { icon: picture(), title: 'None', actions: 'Add', children }),
      dom.empty({ icon: svg(), title: 'None', actions: 'Add' }, children),
    ],
    [jsx(ui.Muted, { children }), dom.muted(children)],
    [jsx(ui.ErrorBox, { children }), dom.errorBox({}, children)],
    [jsx(ui.ErrorBox, { alert: true, children }), dom.errorBox({ alert: true }, children)],
  ],
  fields: () => [
    [jsx(ui.TextField, { 'aria-label': label }), dom.textField({ 'aria-label': label })],
    [jsx(ui.TextField, { invalid: true }), dom.textField({ invalid: true })],
    [jsx(ui.TextArea, { code: true, invalid: true }), dom.textArea({ code: true, invalid: true })],
    [
      jsx(ui.FileField, { accept: 'image/*', className: 'own' }),
      dom.fileField({ accept: 'image/*', class: 'own' }),
    ],
    [jsx(ui.Select, { name: 'n' }), dom.selectField({ name: 'n' })],
    [
      jsx(ui.Switch, { id: 'on', checked: true, onChange: none, children }),
      dom.switchField({ id: 'on', checked: true, onChange: none }, children),
    ],
    [
      jsx(ui.Choice, { ...box, lang: 'ja', children }),
      dom.choice({ ...box, lang: 'ja' }, children),
    ],
    [
      jsx(ui.Choices, { role: 'group', label, inline: true, children }),
      dom.choices({ role: 'group', label, inline: true }, children),
    ],
  ],
  menus: () => [
    [
      jsx(ui.MenuAnchor, { className: 'own', children }),
      dom.menuAnchor({ class: 'own' }, children),
    ],
    [jsx(ui.MenuBody, { hidden: true, children }), dom.menuBody({ hidden: true }, children)],
    [jsx(ui.MenuField, { label, children }), dom.menuField({ label }, children)],
    [
      jsx(ui.MenuDetails, { children: jsx('summary', { children }) }),
      dom.menuDetails({}, dom.h('summary', null, children)),
    ],
  ],
  panels: () => [
    [jsx(ui.PanelHeader, { children }), dom.panelHeader(children)],
    [
      jsx(ui.LogList, { children: jsx('li', { children }) }),
      dom.logList(dom.h('li', null, children)),
    ],
    [jsx(ui.LogName, { children }), dom.logName(children)],
    [jsx(ui.LogText, { children }), dom.logText(children)],
  ],
  texts: () => [
    [jsx(ui.Kbd, { children }), dom.kbd(children)],
    [
      jsx(ui.Disclosure, { title: 'More', name: 'n', open: true, className: 'own', children }),
      dom.disclosure({ title: 'More', name: 'n', open: true, class: 'own' }, children),
    ],
  ],
  tables: () =>
    (['scroll', 'stack'] as const).map((narrow): [ComponentChildren, Element] => [
      jsx(ui.Table, {
        label,
        narrow,
        compact: narrow === 'stack',
        children: jsx('tbody', {
          children: jsx(ui.TableSection, { columns: 2, nested: true, children }),
        }),
      }),
      dom.table(
        { label, narrow, compact: narrow === 'stack' },
        dom.h('tbody', null, dom.tableSection({ columns: 2, nested: true }, children)),
      ),
    ]),
  colors: () => [
    [
      jsx(ui.ColorInput, { label, value: '#0f7b4d', format: 'oklch', onChange: none }),
      dom.colorInput({ label, value: '#0f7b4d', format: 'oklch', onChange: none }),
    ],
    [
      jsx(ui.ColorSwatches, { label, swatches, value: '#ffffff', onChange: none }),
      dom.colorSwatches({ label, swatches, value: '#ffffff', onChange: none }),
    ],
    [
      jsx(ui.ColorSample, { value: '#0f7b4d', before: '#ffffff' }),
      dom.colorSample({ value: '#0f7b4d', before: '#ffffff' }),
    ],
  ],
  bars: () => [
    ...[true, false].map((selected): [ComponentChildren, Element] => [
      jsx(ui.Tab, { selected, className: 'own', children }),
      dom.tab({ selected, class: 'own' }, children),
    ]),
    [jsx(ui.TabList, { 'aria-label': label }), dom.tabList({ 'aria-label': label })],
    [jsx(ui.Tool, { active: true, children }), dom.tool({ active: true }, children)],
    [jsx(ui.ToolSeparator, {}), dom.toolSeparator()],
    ...[undefined, true, false].map((pressed): [ComponentChildren, Element] => [
      jsx(ui.ToolButton, { icon: picture(), label, onClick: none, pressed, disabled: true }),
      dom.toolButton({ icon: svg(), label, onClick: none, pressed, disabled: true }),
    ]),
    ...[true, false].map((disabled): [ComponentChildren, Element] => [
      jsx(ui.ToolMenu, { icon: picture(), label, items, onToggle: none, disabled, children }),
      dom.toolMenu({ icon: svg(), label, items, onToggle: none, disabled }, children),
    ]),
    [
      jsx(ui.ToolSelect, { ...list, prefix: picture(), iconOnly: true }),
      withoutChevron(dom.toolSelect({ ...list, prefix: svg(), iconOnly: true })),
    ],
  ],
};
/** The component draws the arrow with `@najimu/icons`, which says the line in more attributes. */
function withoutChevron(el: Element): Element {
  el.lastElementChild?.remove();
  return el;
}

test.each(Object.keys(pairs))('%s', (name) => {
  pairs[name]?.().forEach(([view, el]) => {
    const component = drawn(view);
    expect(
      shape(
        el instanceof HTMLElement && el.dataset['tool'] !== undefined
          ? withoutChevron(component)
          : component,
      ),
    ).toEqual(shape(el));
  });
});

test('an icon has the shapes that @najimu/icons draws, also for a solid theme', () => {
  const inside = (el: Element): unknown[] => [...el.children].map(shape);
  expect(inside(dom.icon(dom.drawing(search, searchSolid)))).toEqual(
    inside(drawn(jsx(SearchIcon, {}))),
  );
  expect(inside(dom.icon(dom.drawing(arrowUp)))).toEqual(inside(drawn(jsx(ArrowUpIcon, {}))));
  expect(dom.icon(dom.drawing(arrowUp), 'l').getAttribute('class')).toMatch(/is-l/u);
});
