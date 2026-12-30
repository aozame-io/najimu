/** The tabs of open files: they are closed, moved, and tell what is not saved. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../../tests/support/dom';
import { press as key } from '../../../../tests/support/dragPage';
import { all, clear, draw, named, one } from '../../../../tests/support/stage';
import type { DocumentTab, DocumentTabsProps } from '../../src/jsx/index';

setupDom();
const { jsx } = await import('../../../../tests/support/preact');
const { useState } = await import('#jsx');
const ui = await import('../../src/jsx/index');

afterEach(clear);

const FILES: DocumentTab[] = [
  { id: 'a', title: 'main.ts' },
  { id: 'b', title: 'style.css', unsaved: true },
  { id: 'c', title: 'notes.md' },
];
type Props = DocumentTabsProps<DocumentTab>;

/** An app that keeps the files. */
function open(more: Partial<Props> = {}, first = 'a') {
  const onClose = mock((_id: string, _next: string | undefined): void => undefined);
  const onOrder = mock((_items: DocumentTab[]): void => undefined);
  function App() {
    const [items, setItems] = useState(FILES);
    const [selected, setSelected] = useState<string | undefined>(first);
    const props: Props = {
      id: 'files',
      label: 'Open files',
      items,
      value: selected,
      onChange: setSelected,
      onClose: (id, next) => {
        onClose(id, next);
        setItems((now) => now.filter((item) => item.id !== id));
        setSelected(next);
      },
      onOrder: (next) => {
        onOrder(next);
        setItems(next);
      },
      ...more,
    };
    return jsx(ui.DocumentTabs<DocumentTab>, props);
  }
  draw(App, {});
  // The CSS is not here, and the row is what says that `next` is to the side
  one('[role="tablist"]').style.display = 'flex';
  return { onClose, onOrder };
}
const tabs = (): HTMLElement[] => all('[role="tab"]');
const titles = (): string[] => tabs().map((el) => el.title);
const chosen = (): string => one('[role="tab"][aria-selected="true"]').title;
const tab = (title: string): HTMLElement => one(`[role="tab"][title="${title}"]`);

describe('the tabs of open files', () => {
  test('say which are not saved, and what the keys do', () => {
    open();
    expect(named('Open files').getAttribute('role')).toBe('tablist');
    expect(tabs().map((el) => el.textContent)).toEqual([
      'main.ts',
      'style.css unsaved',
      'notes.md',
    ]);
    expect(tab('main.ts').getAttribute('aria-keyshortcuts')).toBe(
      'Delete Shift+ArrowLeft Shift+ArrowRight',
    );
    // Only one is reached with Tab, and nothing but tabs is told in the row
    expect(tabs().map((el) => el.tabIndex)).toEqual([0, -1, -1]);
    expect(all('[role="tablist"] button:not([aria-hidden="true"][tabindex="-1"])')).toEqual([]);
  });
  test('Delete closes, and the focus goes to the one that is selected then', async () => {
    const { onClose } = open({}, 'b');
    tab('style.css').focus();
    key(tab('style.css'), 'Delete');
    await flush(20);
    expect(onClose.mock.calls).toEqual([['b', 'c']]);
    expect([titles(), chosen(), document.activeElement]).toEqual([
      ['main.ts', 'notes.md'],
      'notes.md',
      tab('notes.md'),
    ]);
    key(tab('notes.md'), 'Delete');
    await flush(20);
    key(tab('main.ts'), 'Delete');
    await flush(20);
    expect(onClose.mock.calls.slice(1)).toEqual([
      ['c', 'a'],
      ['a', undefined],
    ]);
    expect(all('[role="tab"], summary')).toEqual([]);
  });
  test('the cross and the wheel button close another one, and the selected one stays', async () => {
    const { onClose } = open();
    one('[title="Close style.css"]').click();
    await flush(20);
    const isStopped = !tab('notes.md').dispatchEvent(
      new MouseEvent('mousedown', { button: 1, bubbles: true, cancelable: true }),
    );
    tab('notes.md').dispatchEvent(new MouseEvent('auxclick', { button: 1, bubbles: true }));
    await flush(20);
    expect(isStopped).toBe(true);
    expect(onClose.mock.calls).toEqual([
      ['b', 'a'],
      ['c', 'a'],
    ]);
    expect(chosen()).toBe('main.ts');
  });
  test('an app that asks first keeps the tab', async () => {
    const onClose = mock((_id: string): void => undefined);
    open({ onClose });
    tab('main.ts').focus();
    key(tab('main.ts'), 'Delete');
    await flush(20);
    expect([titles().length, document.activeElement]).toEqual([3, tab('main.ts')]);
  });
  test('the arrows choose, and with Shift they move', async () => {
    const { onOrder } = open();
    tab('main.ts').focus();
    key(tab('main.ts'), 'ArrowRight');
    await flush(20);
    expect([chosen(), onOrder.mock.calls.length]).toEqual(['style.css', 0]);
    key(tab('style.css'), 'ArrowRight', { shiftKey: true });
    await flush(20);
    expect([titles(), chosen()]).toEqual([['main.ts', 'notes.md', 'style.css'], 'style.css']);
    expect(one('[role="status"]').textContent).toBe('style.css, 3 of 3');
  });
  test('the menu does the same for the selected one', async () => {
    const onNewWindow = mock((_ids: string[]): void => undefined);
    open({ transfer: { type: 'x/y', data: String, onNewWindow } }, 'b');
    const button = one('summary');
    expect(button.getAttribute('aria-label')).toBe('Actions for style.css');
    button.click();
    await flush(20);
    const rows = () => all('[role="menuitem"]');
    expect(rows().map((el) => el.textContent)).toEqual([
      'Move earlier',
      'Move later',
      'Move to new window',
      'Close style.css',
    ]);
    rows()[2]?.click();
    expect(onNewWindow.mock.calls).toEqual([[['b']]]);
    rows()[0]?.click();
    await flush(20);
    expect(titles()).toEqual(['style.css', 'main.ts', 'notes.md']);
  });
  test('without `onClose` and `onOrder` it only chooses', () => {
    const props: Props = {
      id: 'files',
      label: 'Open files',
      items: FILES,
      value: undefined,
      onChange: () => undefined,
    };
    draw(ui.DocumentTabs<DocumentTab>, props);
    expect(all('button, summary, [data-drag-item]')).toEqual([]);
    expect(tabs().map((el) => el.tabIndex)).toEqual([0, -1, -1]);
    expect(tab('main.ts').hasAttribute('aria-keyshortcuts')).toBe(false);
  });
});
