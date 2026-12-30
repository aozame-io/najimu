/** What a `DropZone` takes, and what it says about the rest. */
import { afterEach, beforeEach, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';

setupDom();
const { jsx, render } = await import('../../../tests/support/preact');
const { DropZone } = await import('../src/index');

afterEach(() => render(null, document.body));

const file = (name: string, size = 1): File => new File(['x'.repeat(size)], name);
const onFiles = mock();
const onRefuse = mock();
beforeEach(() => {
  onFiles.mockClear();
  onRefuse.mockClear();
});
async function drop(files: File[], props: Partial<Parameters<typeof DropZone>[0]>): Promise<void> {
  render(jsx(DropZone, { title: 'Files', onFiles, onRefuse, ...props }), document.body);
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.assign(event, { dataTransfer: { types: ['Files'], files } });
  document.querySelector('[role="group"]')?.dispatchEvent(event);
  await flush(20);
}

test('each file that is not taken has its reason', async () => {
  const [text, large, first, second, third] = [
    file('a.txt'),
    file('large.png', 11),
    file('1.png', 10),
    file('2.png'),
    file('3.png'),
  ] as const;
  await drop([text, large, first, second, third], {
    accept: '.png',
    multiple: true,
    maxFileSize: 10,
    maxFiles: 2,
  });
  expect(onFiles.mock.calls).toEqual([[[first, second]]]);
  expect(onRefuse.mock.calls).toEqual([
    [
      [text, large, third],
      [
        { file: text, reason: 'type' },
        { file: large, reason: 'size' },
        { file: third, reason: 'count' },
      ],
    ],
  ]);
});

test('without `multiple` it is one, whatever `maxFiles` says, and with no room none', async () => {
  const [a, b] = [file('a'), file('b')];
  await drop([a, b], { maxFiles: 5 });
  expect(onFiles.mock.calls).toEqual([[[a]]]);
  expect(onRefuse.mock.calls).toEqual([[[b], [{ file: b, reason: 'count' }]]]);
  onFiles.mockClear();
  await drop([a], { multiple: true, maxFiles: 0 });
  expect(onFiles).not.toHaveBeenCalled();
});

test('without limits everything is taken, and nothing is refused', async () => {
  const all = [file('a', 100), file('b'), file('c')];
  await drop(all, { multiple: true });
  expect(onFiles.mock.calls).toEqual([[all]]);
  expect(onRefuse).not.toHaveBeenCalled();
});
