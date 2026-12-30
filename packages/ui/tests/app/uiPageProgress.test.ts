/** The line along the top of the window while the app goes to another page. */
import { afterEach, expect, test } from 'bun:test';

import { flush, setupDom, waitFor } from '../../../../tests/support/dom';
import { clear, draw, one } from '../../../../tests/support/stage';

setupDom();
const ui = await import('../../src/jsx/index');

afterEach(clear);
const said = (): string => one('[role="status"]').textContent;

test('a page that takes a while is said, until it is there', async () => {
  const start = performance.now();
  draw(ui.PageProgress, { busy: true });
  expect(said()).toBe('');
  const isBusy = (): boolean => one('.najimu-line').classList.contains('is-busy');
  await waitFor(isBusy);
  await waitFor(() => said() === 'Loading');
  // A slow machine only makes it later
  expect(performance.now() - start).toBeGreaterThan(290);
  draw(ui.PageProgress, { busy: false });
  await waitFor(() => said() === '' && !isBusy());
});

test('a quick page is not said', async () => {
  const label = 'Loading the page';
  draw(ui.PageProgress, { busy: true, label });
  await flush();
  draw(ui.PageProgress, { busy: false, label });
  await Bun.sleep(320);
  await flush();
  expect(said()).toBe('');
  draw(ui.PageProgress, { busy: true, label });
  await waitFor(() => said() === label);
});
