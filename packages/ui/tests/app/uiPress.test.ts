/** What is pressed as a whole (rows, pictures), the button for files, and the small sizes of the tools. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { setupDom } from '../../../../tests/support/dom';
import type { ComponentChildren } from '../../../../tests/support/preact';

setupDom();
const { jsx, render } = await import('../../../../tests/support/preact');
const ui = await import('../../src/jsx/index');

let box: HTMLElement;
function draw(view: ComponentChildren): HTMLElement {
  box = document.createElement('div');
  document.body.append(box);
  render(view, box);
  return box;
}
afterEach(() => {
  render(null, box);
  box.remove();
});
const one = (selector: string): HTMLElement => {
  const found = box.querySelector<HTMLElement>(selector);
  if (found === null) throw new Error(`No ${selector}`);
  return found;
};

describe('a row to press', () => {
  test('the button gets what is given, and says what is current and pressed', () => {
    const onClick = mock();
    const onPointerDown = mock();
    draw(
      jsx(ui.RowButton, {
        title: 'Cover',
        children: 'Today',
        current: true,
        onClick,
        onPointerDown,
      }),
    );
    const button = one('button');
    expect(button.getAttribute('type')).toBe('button');
    expect(button.getAttribute('aria-current')).toBe('true');
    expect(button.hasAttribute('aria-pressed')).toBe(false);
    expect(button.textContent).toBe('CoverToday');
    button.click();
    button.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect([onClick.mock.calls.length, onPointerDown.mock.calls.length]).toEqual([1, 1]);
  });

  test('one that can be pressed says that it is off', () => {
    draw(jsx(ui.RowButton, { title: 'Cover', pressed: false }));
    expect(one('button').getAttribute('aria-pressed')).toBe('false');
    expect(one('button').hasAttribute('aria-current')).toBe(false);
  });

  test('its actions are beside the button, and a press on them is none on the row', () => {
    const [onClick, onDelete] = [mock(), mock()];
    draw(
      jsx(ui.RowButton, {
        title: 'Cover',
        onClick,
        actions: jsx(ui.Button, { id: 'delete', onClick: onDelete, children: 'Delete' }),
      }),
    );
    expect(one('#delete').parentElement?.closest('button')).toBeNull();
    one('#delete').click();
    expect([onClick.mock.calls.length, onDelete.mock.calls.length]).toEqual([0, 1]);
  });

  test('only a title that is cut off is in the tooltip', () => {
    draw(jsx(ui.RowButton, { title: 'A long one', truncate: true }));
    expect(one('button').title).toBe('A long one');
    render(jsx(ui.RowButton, { title: 'A long one' }), box);
    expect(one('button').title).toBe('');
  });
});

describe('a picture to press', () => {
  test('its name is its words, without the picture', () => {
    const onKeyDown = mock();
    draw(
      jsx(ui.PictureCard, {
        picture: jsx('svg', {}),
        title: 'Hills',
        pressed: true,
        ratio: 2,
        onKeyDown,
      }),
    );
    const button = one('button');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(one('svg').closest('[aria-hidden="true"]')).not.toBeNull();
    expect(button.textContent).toBe('Hills');
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });
  test('the small one only looks different', () => {
    const card = (size?: 's' | 'm'): Element => {
      draw(jsx(ui.PictureCard, { picture: jsx('svg', {}), title: 'Hills', size }));
      return one('button');
    };
    const [usual, small] = [card().className, card('s')];
    expect(card('m').className).toBe(usual);
    expect(small.textContent).toBe('Hills');
    expect(card('s').className).not.toBe(usual);
  });
});

describe('a button for files', () => {
  test('it tells of a window that was closed without a file', () => {
    const onCancel = mock();
    draw(jsx(ui.FileButton, { onFiles: mock(), onCancel, children: 'Open…' }));
    one('button').click();
    one('input').dispatchEvent(new Event('cancel', { bubbles: true }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
  test('it asks for a folder', () => {
    draw(jsx(ui.FileButton, { onFiles: mock(), directory: true, children: 'Folder…' }));
    expect(one('input').hasAttribute('webkitdirectory')).toBe(true);
  });

  const choose = (...files: File[]): void => {
    const input = one('input') as HTMLInputElement;
    Object.defineProperty(input, 'files', { configurable: true, value: files });
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const png = new File(['x'], 'a.png', { type: 'image/png' });
  const text = new File(['x'], 'a.txt', { type: 'text/plain' });

  test('a press opens the window of the browser, unless it is busy or disabled', () => {
    const opened = mock();
    const view = (more: object) =>
      jsx(ui.FileButton, { onFiles: mock(), children: 'Open…', ...more });
    draw(view({}));
    one('input').addEventListener('click', () => {
      opened();
    });
    one('button').click();
    expect(opened).toHaveBeenCalledTimes(1);
    render(view({ busy: true }), box);
    one('button').click();
    render(view({ disabled: true }), box);
    one('button').click();
    expect(opened).toHaveBeenCalledTimes(1);
  });

  test('it hands over what fits, and tells what does not', () => {
    const [onFiles, onRefuse] = [mock(), mock()];
    draw(
      jsx(ui.FileButton, { accept: 'image/*', multiple: true, onFiles, onRefuse, children: '+' }),
    );
    choose(png, text);
    expect(onFiles.mock.calls).toEqual([[[png]]]);
    expect(onRefuse.mock.calls).toEqual([[[text]]]);
    choose(text);
    expect(onFiles).toHaveBeenCalledTimes(1);
  });

  test('the field is hidden, and nothing goes to it with the Tab key', () => {
    draw(jsx(ui.FileButton, { onFiles: mock(), children: 'Open…' }));
    expect((one('input') as HTMLInputElement).hidden).toBe(true);
  });
});

describe('small ones, headings and all of the window', () => {
  test('tools, menus, colors and the title of a part that opens take a size', () => {
    const icon = jsx('svg', {});
    const nothing = (): void => undefined;
    const swatches = [{ value: '#0f7b4d', title: 'Green' }];
    const views: [ComponentChildren, string][] = [
      [jsx(ui.Tool, { size: 's', children: '100%' }), 'button'],
      [jsx(ui.ToolButton, { size: 's', icon, label: 'Grid' }), 'button'],
      [jsx(ui.ToolLink, { size: 's', icon, label: 'Help', href: '#a' }), 'a'],
      [
        jsx(ui.ToolMenu, { size: 's', icon, label: 'Show', items: [], onToggle: nothing }),
        'summary',
      ],
      [
        jsx(ui.ToolSelect, { size: 's', label: 'Zoom', items: [], value: '', onChange: nothing }),
        'button',
      ],
      [jsx(ui.Menu, { size: 's', label: 'File', children: '' }), 'summary'],
      [jsx(ui.Menu, { size: 's', label: 'File', children: '' }), '[role="menu"]'],
      [jsx(ui.ContextMenu, { size: 's', label: 'Row', menu: '', children: '' }), '[role="menu"]'],
      [jsx(ui.ColorSwatches, { size: 's', label: 'Color', swatches }), '[role="radiogroup"]'],
      [jsx(ui.Disclosure, { size: 's', title: 'More', children: '' }), 'summary'],
      [jsx(ui.RowButton, { size: 's', title: 'Cover' }), '[data-row-button]'],
    ];
    views.forEach(([view, selector]) => {
      draw(view);
      expect(one(selector).className).toContain('is-s');
      render(null, box);
      box.remove();
    });
  });

  test('a heading goes down to the fourth level', () => {
    draw(jsx(ui.Heading, { level: 4, children: 'Lines' }));
    expect(one('h4').className).toContain('is-4');
  });

  test('a dialog that fills the window keeps its name for screen readers', () => {
    draw(jsx(ui.Dialog, { id: 'show', title: 'Slides', description: 'Ten', fullscreen: true }));
    const dialog = one('dialog');
    expect(dialog.className).toContain('is-fullscreen');
    expect(one(`#${dialog.getAttribute('aria-labelledby') ?? ''}`).textContent).toBe('Slides');
    expect(one('h2').className).toContain('unseen');
  });
});
