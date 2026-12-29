/** Each part of `@najimu/ui/dom` draws the same element as the component of the same name. */
import { expect, test } from 'bun:test';

import type { ComponentChildren } from 'preact';

import { setupDom } from '../../../../tests/dom';

setupDom();

const { jsx, render } = await import('../../../../tests/preact');
const dom = await import('../../dom/index');
const ui = await import('../../jsx/index');
const { SearchIcon, ArrowUpIcon } = await import('@najimu/icons');
const { search, arrowUp } = await import('@najimu/icons/drawings');
const { search: searchSolid } = await import('@najimu/icons/drawings/solid');

/** An element with its attributes in one order, since that is no difference. */
const shape = (el: Element): unknown => ({
  tag: el.localName,
  attributes: Object.fromEntries(
    [...el.attributes]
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
  bars: () => [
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
