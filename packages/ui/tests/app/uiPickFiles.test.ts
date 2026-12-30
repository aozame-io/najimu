/** Files that are asked for from anything that is pressed, and what an iPhone is told. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { setupDom } from '../../../../tests/support/dom';

setupDom();
const ui = await import('../../src/jsx/index');
const { acceptOn } = await import('../../src/jsx/buttons/pickFiles');

const png = new File(['x'], 'a.png', { type: 'image/png' });
const text = new File(['x'], 'a.txt', { type: 'text/plain' });
const field = (): HTMLInputElement | null => document.querySelector('input[type="file"]');
const choose = (...files: File[]): void => {
  const input = field();
  if (input === null) throw new Error('No field');
  Object.defineProperty(input, 'files', { value: files, configurable: true });
  input.dispatchEvent(new Event('change'));
};
afterEach(() => field()?.remove());

describe('what the window of the system is told', () => {
  test('on an iPhone and an iPad all files, where they do not know the ending', () => {
    expect(acceptOn('image/*,.board', 'ios')).toBe('');
    expect(acceptOn('.board', 'ipados')).toBe('');
    expect(acceptOn('.board', 'macos')).toBe('.board');
  });
  test('what they know stays: then only that can be chosen', () => {
    expect(acceptOn('image/*, .PDF,.docx', 'ios')).toBe('image/*, .PDF,.docx');
    expect(acceptOn('', 'ios')).toBe('');
  });
});

describe('asking for files without a button', () => {
  test('it hands over what fits, tells what does not, and leaves nothing on the page', () => {
    const [onFiles, onRefuse] = [mock<(files: File[]) => void>(), mock<(files: File[]) => void>()];
    ui.pickFiles({ accept: 'image/*', multiple: true, onFiles, onRefuse });
    expect([field()?.accept, field()?.multiple, field()?.hidden]).toEqual(['image/*', true, true]);
    choose(png, text);
    expect(onFiles.mock.calls).toEqual([[[png]]]);
    expect(onRefuse.mock.calls).toEqual([[[text]]]);
    expect(field()).toBeNull();
  });
  test('a window that is closed without a file, and a folder with nothing in it, tell so', () => {
    const onFiles = mock<(files: File[]) => void>();
    const onCancel = mock<() => void>();
    ui.pickFiles({ onFiles, onCancel });
    field()?.dispatchEvent(new Event('cancel'));
    expect([field(), onCancel.mock.calls.length]).toEqual([null, 1]);
    ui.pickFiles({ directory: true, onFiles, onCancel });
    choose();
    expect(onCancel).toHaveBeenCalledTimes(2);
    // Files that do not fit are not a window that was closed
    ui.pickFiles({ accept: 'image/*', onFiles, onCancel });
    choose(text);
    expect(onCancel).toHaveBeenCalledTimes(2);
  });
  test('without `onCancel` it says nothing', () => {
    const onFiles = mock<(files: File[]) => void>();
    ui.pickFiles({ directory: true, onFiles });
    expect(field()?.webkitdirectory).toBe(true);
    field()?.dispatchEvent(new Event('cancel'));
    expect([field(), onFiles.mock.calls.length]).toEqual([null, 0]);
  });
});
