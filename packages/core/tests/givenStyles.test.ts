/** What `UiProvider` puts on the page, with and without the styles that the packages give it. */
import { expect, test } from 'bun:test';

import { setupDom } from '../../../tests/support/dom';

setupDom();
const { jsx, render } = await import('../../../tests/support/preact');
const { UiProvider } = await import('../src/index');
const { giveStyles, givenStyles } = await import('../src/serverStyles');

function draw(props: { nonce?: string; styles?: boolean }): string {
  const box = document.createElement('div');
  render(jsx(UiProvider, { ...props, children: 'App' }), box);
  const html = box.firstElementChild?.innerHTML ?? '';
  render(null, box);
  return html;
}

// In this order: what was given stays given
test('it adds nothing where a bundler brings the styles', () => {
  expect(givenStyles()).toBe('');
  expect(draw({ nonce: 'x' })).toBe('App');
});

test('it writes the styles of each package once, unless the page has them', () => {
  giveStyles('core', 'a > b {}');
  giveStyles('maps', 'i {}');
  giveStyles('core', 'a > b {}');
  expect(draw({ nonce: 'x' })).toBe('<style nonce="x">a > b {}\ni {}</style>App');
  expect(draw({ styles: false })).toBe('App');
});

test('one in another does not write them again', () => {
  const box = document.createElement('div');
  render(jsx(UiProvider, { children: jsx(UiProvider, { children: 'App' }) }), box);
  expect(box.querySelectorAll('style')).toHaveLength(1);
});
