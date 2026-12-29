/** What a menu, a popover, the palette and a toast can do beyond the usual. */
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';

import { open, press, standInForPopovers, titles, type } from '../../../../tests/chooseLists';
import { flush, setupDom, waitFor } from '../../../../tests/dom';
import { all, clear, draw, one } from '../../../../tests/stage';

setupDom();
const { jsx } = await import('../../../../tests/preact');
const ui = await import('../../jsx/index');

beforeEach(standInForPopovers);
afterEach(clear);

describe('an item of a menu', () => {
  test('that leads somewhere is a link, and Space presses it as the other items', async () => {
    const chosen = mock();
    draw(ui.MenuItem, { title: 'Settings', href: '#settings', onClick: chosen });
    const item = one('[role="menuitem"]');
    expect(item.tagName).toBe('A');
    expect(item.getAttribute('href')).toBe('#settings');
    await press(item, 'x');
    expect(chosen).not.toHaveBeenCalled();
    await press(item, ' ');
    expect(chosen).toHaveBeenCalledTimes(1);
  });
  test('does not run a script as an address', () => {
    // oxlint-disable-next-line no-script-url -- what is tested
    draw(ui.MenuItem, { title: 'Settings', href: 'javascript:alert(1)' });
    expect(one('[role="menuitem"]').hasAttribute('href')).toBe(false);
  });
  test('that is off cannot be chosen, also when it would be a link', () => {
    draw(ui.MenuItem, { title: 'Paste', disabled: true });
    expect(one('button').hasAttribute('disabled')).toBe(true);
    draw(ui.MenuItem, { title: 'Settings', href: '#settings', disabled: true });
    expect(all('a')).toHaveLength(0);
    expect(one('button').hasAttribute('disabled')).toBe(true);
  });
  test('that takes something away looks like it', () => {
    draw(ui.MenuItem, { title: 'Delete', tone: 'danger' as const });
    expect(one('button').className).toContain('is-danger');
    draw(ui.MenuItem, { title: 'Delete' });
    expect(one('button').className).not.toContain('is-danger');
  });
  test('the keys of the menu pass by one that is off, and reach a link', async () => {
    draw(ui.Menu, {
      label: 'Actions',
      children: [
        jsx(ui.MenuItem, { title: 'Paste', disabled: true }),
        jsx(ui.MenuItem, { title: 'Settings', href: '#settings' }),
        jsx(ui.MenuItem, { title: 'Delete', tone: 'danger' }),
      ],
    });
    await flush(60);
    one('summary').focus();
    await press(one('summary'), 'ArrowDown');
    expect(document.activeElement?.textContent).toBe('Settings');
    await press(document.activeElement ?? one('summary'), 'ArrowDown');
    expect(document.activeElement?.textContent).toBe('Delete');
  });
});

test('what is in a popover can close it', () => {
  draw(ui.Popover, {
    label: 'Rename',
    title: 'Rename',
    children: (close: () => void) => jsx('button', { id: 'done', onClick: close }),
  });
  const panel = one('[popover]');
  panel.showPopover();
  expect(open.has(panel)).toBe(true);
  one('#done').click();
  expect(open.has(panel)).toBe(false);
});

describe('a palette whose commands are found elsewhere', () => {
  const COMMANDS = [
    { id: 'a', title: 'Ada Lovelace', onRun: () => undefined },
    { id: 'b', title: 'Order 1042', onRun: () => undefined },
  ];
  test('tells what is typed and shows what it is given', async () => {
    const onSearch = mock();
    draw(ui.CommandPalette, { title: 'Go to', searchLabel: 'Find', commands: COMMANDS, onSearch });
    await type('zzz');
    expect(onSearch.mock.calls).toEqual([['zzz']]);
    expect(titles()).toEqual(['Ada Lovelace', 'Order 1042']);
    one('dialog').dispatchEvent(new Event('close'));
    await flush(60);
    // The next one to open it begins with all there is
    expect(onSearch.mock.calls).toEqual([['zzz'], ['']]);
    one('dialog').dispatchEvent(new Event('close'));
    expect(onSearch).toHaveBeenCalledTimes(2);
  });

  test('is closed for the app as soon as Escape is pressed, and only once', async () => {
    const onClose = mock();
    const onSearch = mock();
    draw(ui.CommandPalette, {
      title: 'Go to',
      searchLabel: 'Find',
      commands: COMMANDS,
      onSearch,
      onClose,
      open: true,
    });
    await type('ada');
    const pressed = press(one('input'), 'Escape');
    expect(onClose).toHaveBeenCalledTimes(1);
    await pressed;
    await flush(60);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSearch.mock.calls).toEqual([['ada'], ['']]);
  });

  test('is closed by a press beside it, not by one that began in it', async () => {
    const onClose = mock();
    draw(ui.CommandPalette, {
      title: 'Go to',
      searchLabel: 'Find',
      commands: COMMANDS,
      onClose,
      open: true,
    });
    await flush();
    const dialog = one('dialog');
    dialog.getBoundingClientRect = () => new DOMRect(20, 80, 300, 400);
    const at = (name: string, x: number, target: Element = dialog) =>
      target.dispatchEvent(new MouseEvent(name, { clientX: x, clientY: 200, bubbles: true }));
    const pressAt = (from: number, to: number) => {
      at('pointerdown', from);
      at('click', to);
    };
    pressAt(30, 30);
    pressAt(30, 5);
    pressAt(5, 30);
    at('click', 5);
    at('pointerdown', 5, one('input'));
    at('click', 5, one('input'));
    expect(onClose).not.toHaveBeenCalled();
    pressAt(5, 5);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(dialog.hasAttribute('open')).toBe(false);
    await flush(60);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('is closed by its button, which comes after the field', async () => {
    const onClose = mock();
    draw(ui.CommandPalette, {
      title: 'Go to',
      searchLabel: 'Find',
      commands: COMMANDS,
      onClose,
      open: true,
    });
    await flush();
    const [field, close] = all('dialog :is(input, button)');
    expect(field?.tagName).toBe('INPUT');
    expect(close?.getAttribute('aria-label')).toBe('Close');
    close?.click();
    await flush(60);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(one('dialog').hasAttribute('open')).toBe(false);
  });

  test('keeps the choice on `ready` when others come above it, until the arrows are used', async () => {
    const run = mock<(id: string) => void>();
    const show = (ids: readonly string[], ready?: string) =>
      draw(ui.CommandPalette, {
        title: 'Go to',
        searchLabel: 'Find',
        commands: ids.map((id) => ({
          id,
          title: id,
          onRun: () => {
            run(id);
          },
        })),
        onSearch: () => undefined,
        ready,
      });
    const active = () => one('[data-active]').textContent;
    show(['a', 'b']);
    expect(active()).toBe('a');
    show(['new', 'a', 'b'], 'a');
    expect(active()).toBe('a');
    await press(one('input'), 'ArrowUp');
    expect(active()).toBe('new');
    show(['new', 'b'], 'a');
    await press(one('input'), 'Enter');
    expect(run.mock.calls).toEqual([['new']]);
    clear();
    show(['new', 'b'], 'a');
    expect(active()).toBe('new');
  });
});

describe('a toast with an id', () => {
  let toast: ReturnType<typeof ui.useToast>;
  function App() {
    toast = ui.useToast();
    return null;
  }
  const toasts = () => all('[data-toast]');
  const show = async (...args: Parameters<typeof toast>): Promise<void> => {
    toast(...args);
    await flush(60);
  };
  beforeEach(() => draw(ui.Toasts, { children: jsx(App, {}) }));

  test('stays while it is busy, and then gets other words in its place', async () => {
    await show('Sending…', { id: 'send', busy: true, seconds: 0.05 });
    await show('Copied');
    await flush(200);
    const [first] = toasts();
    expect(first?.textContent).toContain('Sending…');
    await show('It is there.', { id: 'send', title: 'Sent', seconds: 0.2 });
    expect(toasts()).toHaveLength(2);
    expect(toasts()[0]).toBe(first as HTMLElement);
    expect(first?.textContent).toBe('SentIt is there.');
    await waitFor(() => toasts().length === 1);
    expect(toasts()[0]?.textContent).toContain('Copied');
  });
  test('begins its time again with other words, also with the same options', async () => {
    await show('1 file', { id: 'files', seconds: 0.4 });
    await flush(250);
    await show('2 files', { id: 'files', seconds: 0.4 });
    await flush(250);
    expect(toasts()).toHaveLength(1);
    await waitFor(() => toasts().length === 0);
  });
  test('without one, the same words show twice', async () => {
    await show('Copied');
    await show('Copied');
    expect(toasts()).toHaveLength(2);
  });
});
