/** `Checkbox` and `Radio`, the names that most people look for. */
import { afterEach, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../../tests/support/dom';

setupDom();
const { jsx, render } = await import('../../../../tests/support/preact');
const { Checkbox, Radio } = await import('../../src/jsx/index');
afterEach(() => render(null, document.body));

test.each([
  ['checkbox', Checkbox],
  ['radio', Radio],
] as const)('a %s is what its name says, with all that a `Choice` takes', async (type, Part) => {
  const onChange = mock<(on: boolean) => void>();
  render(jsx(Part, { name: 'it', value: 'a', onChange, children: 'Its name' }), document.body);
  await flush();
  const input = document.querySelector('input');
  expect(input?.type).toBe(type);
  expect(input?.name).toBe('it');
  expect(input?.labels?.[0]?.textContent).toBe('Its name');
  input?.click();
  expect(onChange.mock.calls).toEqual([[true]]);
});
