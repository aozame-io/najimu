/**
 * Lists with very many rows, of every package that has some: a change to one row draws that row and not
 * the others, and a row that was left alone still does what the app wants now.
 */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import { h, type ComponentType } from 'preact';

import { flush, setupDom } from '../support/dom';
import { countDrawn, drawnOut } from '../support/drawn';
import { all, clear, draw } from '../support/stage';

setupDom();
const ui = await import('../../packages/ui/src/jsx/index');
const { AlertList, EventTimeline, LogView, TraceView } =
  await import('../../packages/dashboard/src/index');
const { ConversationList, chatJa } = await import('../../packages/chat/src/index');
const { DownloadList, UploadList } = await import('../../packages/files/src/index');
const { InvitationList, MemberList } = await import('../../packages/organization/src/index');
const { TrackList } = await import('../../packages/media/src/index');

beforeEach(() => {
  Object.assign(HTMLElement.prototype, { showPopover() {}, hidePopover() {}, scrollIntoView() {} });
});
afterEach(async () => {
  await flush(60);
  clear();
});

const MANY = 300;
/** Each row is looked at. What is in it is not: that is four times as much, or more. */
const LOOKED_AT = MANY * 3.5;

type Item = { id: string };
type Told = (...args: unknown[]) => void;
type Part = {
  name: string;
  /** The part with these items, and with what the app does on a press. */
  view: (items: readonly Item[], told: Told) => [ComponentType<never>, object];
  item: (at: number) => Item;
  /** What another text in an item is. */
  changed: object;
  rows: string;
  /** What is pressed in a row, and what the app is told of the row `at`. */
  press?: [selector: string, told: (item: Item) => unknown[]];
};

const roles = [{ id: 'admin', title: 'Admin' }];
const two = (n: number): string => String(n).padStart(2, '0');
const whole = (item: Item): unknown[] => [item];
const itsId = ({ id }: Item): unknown[] => [id];
/** The items are of the type that the part takes: `item` beside it makes them. */
const part = <P extends object>(component: ComponentType<P>, props: object) =>
  [component, props] as unknown as [ComponentType<never>, object];

const PARTS: Part[] = [
  {
    name: 'ListBox',
    view: (items, told) =>
      part(ui.ListBox, { label: 'x', items, value: [], onChange: ([id]: string[]) => told(id) }),
    item: (at) => ({ id: `i${at}`, title: `Row ${at}`, description: 'More' }) as Item,
    changed: { title: 'New' },
    rows: '[role="option"]',
    press: ['[role="option"]', itsId],
  },
  {
    name: 'CommandPalette',
    view: (commands) =>
      part(ui.CommandPalette, { title: 'x', searchLabel: 'x', commands, open: true }),
    item: (at) => ({ id: `i${at}`, title: `Row ${at}`, keys: 'Ctrl K', onRun: () => {} }) as Item,
    changed: { title: 'New' },
    rows: '[role="option"]',
  },
  {
    name: 'LogView',
    view: (lines, onFind) => part(LogView, { label: 'x', lines, onFind }),
    item: (at) =>
      ({
        id: `i${at}`,
        at: '2026-12-22T09:30:15',
        level: 'info',
        text: `Row ${at}`,
        fields: { host: `h${at}` },
      }) as Item,
    changed: { text: 'New' },
    rows: 'ul > li',
    press: ['dd button', ({ id }) => ['host', id.replace('i', 'h')]],
  },
  {
    name: 'TraceView',
    view: (spans, onSelect) => part(TraceView, { label: 'x', spans, onSelect }),
    item: (at) => ({ id: `i${at}`, name: `Row ${at}`, start: at, duration: 500 }) as Item,
    changed: { name: 'New' },
    rows: '[role="treeitem"]',
    press: ['[role="treeitem"]', itsId],
  },
  {
    name: 'AlertList',
    view: (items) => part(AlertList, { label: 'x', items }),
    item: (at) => ({ id: `i${at}`, title: `Row ${at}`, state: 'firing', time: '10:42' }) as Item,
    changed: { title: 'New' },
    rows: '[aria-label="x"] > li',
  },
  {
    name: 'EventTimeline',
    view: (events) => part(EventTimeline, { label: 'x', events, unit: 'day', open: () => true }),
    item: (at) =>
      ({
        id: `i${at}`,
        title: `Row ${at}`,
        at: `2026-${two(1 + Math.floor(at / 28))}-${two(1 + (at % 28))}T10:00`,
      }) as Item,
    changed: { title: 'New' },
    rows: 'ol li li',
  },
  {
    name: 'ConversationList',
    view: (items, onSelect) => part(ConversationList, { label: 'x', items, onSelect }),
    item: (at) => ({ id: `i${at}`, name: `Row ${at}`, text: 'Hello', time: '10:42' }) as Item,
    changed: { text: 'New' },
    rows: 'li',
    press: ['li button', itsId],
  },
  {
    name: 'TrackList',
    view: (tracks, onPlay) => part(TrackList, { label: 'x', tracks, onPlay }),
    item: (at) => ({ id: `i${at}`, title: `Row ${at}`, src: 'x.mp3', duration: 90 }) as Item,
    changed: { title: 'New' },
    rows: 'li',
    press: ['li button', whole],
  },
  ...[UploadList, DownloadList].map((component, at) => ({
    name: at === 0 ? 'UploadList' : 'DownloadList',
    view: (items: readonly Item[], onCancel: Told) =>
      part(component, { label: 'x', items, onCancel }),
    item: (i: number): Item => {
      const file = { id: `i${i}`, name: `Row ${i}`, busy: true, progress: 0.1 };
      return file;
    },
    changed: { detail: 'New' },
    rows: 'li',
    press: ['li button', whole] as [string, typeof whole],
  })),
  {
    name: 'MemberList',
    view: (members, told) =>
      part(MemberList, { label: 'x', members, roles, onRole: (member: Item) => told(member) }),
    item: (at) =>
      ({ id: `i${at}`, name: `Row ${at}`, email: 'a@example.com', role: 'admin' }) as Item,
    changed: { name: 'New' },
    rows: 'li',
  },
  {
    name: 'InvitationList',
    view: (invitations, onRevoke) =>
      part(InvitationList, { label: 'x', invitations, roles, onRevoke }),
    item: (at) =>
      ({ id: `i${at}`, email: `Row ${at}`, role: 'admin', sent: new Date('2026-12-22') }) as Item,
    changed: { email: 'New' },
    rows: 'li',
    press: ['li button', whole],
  },
];

const show = ([component, props]: [ComponentType<never>, object]): void =>
  draw(component as unknown as ComponentType<object>, props);
const none: Told = () => undefined;

describe.each(PARTS)('$name with many rows', ({ view, item, changed, rows, press }) => {
  const made = (count = MANY): Item[] => Array.from({ length: count }, (_, at) => item(at));

  test('one that changes is the only one that is drawn', async () => {
    const items = made();
    show(view(items, none));
    await drawnOut();
    const before = all(rows);
    expect(before).toHaveLength(MANY);
    const next = items.with(1, { ...item(1), ...changed });
    // The functions of the app are new ones each time, as most apps write them
    expect(await countDrawn(() => show(view(next, () => undefined)))).toBeLessThan(LOOKED_AT);
    const texts = all(rows).map(({ textContent }) => textContent);
    expect(texts[1]).toContain('New');
    expect(texts.filter((text) => text.includes('New'))).toHaveLength(1);
    // The rows are the same ones, so none lost the focus or what was open in it
    expect(all(rows).filter((row, at) => row !== before[at])).toEqual([]);
  });

  test('an item that the app changes in place shows, though it is the same object', async () => {
    const items = made(3);
    show(view(items, none));
    await flush(60);
    Object.assign(items[1] ?? {}, changed);
    show(view([...items], none));
    expect(all(rows)[1]?.textContent).toContain('New');
  });

  test.if(press !== undefined)('a row that was left alone calls the function of now', async () => {
    const [selector, saidOf] = press ?? ['', whole];
    const [old, now] = [mock(none), mock(none)];
    show(view(made(3), old));
    await flush(60);
    // Other objects that look the same: the app gets those of now
    const next = made(3).map((one) => Object.assign(one, { more: 'known now' }));
    show(view(next, now));
    await flush(60);
    all(selector)[2]?.click();
    expect(old).not.toHaveBeenCalled();
    expect(now.mock.calls.map((args) => args.slice(0, 2))).toEqual([saidOf(next[2] ?? { id: '' })]);
  });
});

describe('the keys in a long list', () => {
  const down = (el: HTMLElement | undefined) => () =>
    el?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  const named = (name: string): Part | undefined => PARTS.find((one) => one.name === name);

  test.each([
    ['ListBox', '[role="listbox"]', '[data-active]'],
    ['CommandPalette', 'input', '[data-active]'],
    ['TraceView', '[role="tree"]', '[tabindex="0"][data-span]'],
  ])('%s: an arrow draws the two rows it goes between', async (name, target, here) => {
    const it = named(name);
    if (it === undefined) throw new Error(`no ${name}`);
    show(
      it.view(
        Array.from({ length: MANY }, (_, at) => it.item(at)),
        none,
      ),
    );
    await flush(60);
    const el = all(target)[0];
    await countDrawn(down(el));
    const from = all(here)[0];
    expect(await countDrawn(down(el))).toBeLessThan(LOOKED_AT);
    expect(all(here)).toHaveLength(1);
    expect(all(here)[0]).toBe(from?.nextElementSibling as HTMLElement);
  });
});

test('another language comes into rows that are kept', async () => {
  const items = [{ id: 'a', name: 'Aoi', typing: true }];
  const say = async (locale: string): Promise<string> => {
    draw(ui.UiProvider, {
      locale,
      words: { ja: [ui.ja, chatJa] },
      children: h(ConversationList, { label: 'x', items }),
    });
    await flush(60);
    return all('li')[0]?.textContent ?? '';
  };
  expect(await say('en')).toContain('Writing');
  expect(await say('ja')).toContain('入力中');
});

describe('rows that a finger pushes aside', () => {
  test('only one that is opened is measured, and all of it shows', async () => {
    const width = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
    const measured = mock(() => 120);
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      configurable: true,
      get: measured,
    });
    try {
      const row = (at: number) =>
        h(ui.SwipeActions, {
          key: at,
          label: 'More',
          actions: [{ label: 'Delete', onPress() {} }],
        });
      draw(
        () =>
          h(
            'div',
            {},
            Array.from({ length: 50 }, (_, at) => row(at)),
          ),
        {},
      );
      await flush(60);
      expect(measured).not.toHaveBeenCalled();
      const button = all('[aria-label="More"]')[7];
      button?.click();
      await flush(60);
      const box = button?.parentElement?.parentElement;
      expect(box?.style.getPropertyValue('--shown')).toBe('120px');
      expect(button?.getAttribute('aria-expanded')).toBe('true');
    } finally {
      if (width === undefined) Reflect.deleteProperty(HTMLElement.prototype, 'offsetWidth');
      else Object.defineProperty(HTMLElement.prototype, 'offsetWidth', width);
    }
  });
});
