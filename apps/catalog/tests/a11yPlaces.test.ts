/**
 * On every story: nothing makes a narrow place wider. A grid and a row ask what is in them for its least width,
 * and one that is too wide pushes the page out. Apps found a table and a chart that did, before the tests.
 */
import { expect, test } from 'bun:test';

import { catalogPages } from './catalogPage';

const onEachStory = catalogPages();

/** Puts what the story draws into a place of 360px, in the ways that pages do, and says where it is wider. */
const IN_PLACES = `(async () => {
  // The box that every story is drawn in (withSurface.tsx)
  const place = document.querySelector('#storybook-root [data-place]');
  if (!place?.firstElementChild) return [];
  const wrong = [];
  const own = place.style.cssText;
  document.querySelectorAll('dialog[open]').forEach((el) => el.close());
  for (const [name, style] of Object.entries({
    'a block': '',
    'a grid': 'display: grid; grid-template-columns: 1fr;',
    'a row': 'display: flex;',
  })) {
    // Several beside each other have a least width together. A wrapper without a box stands for several
    const [first] = place.children;
    if (name === 'a row' && (place.children.length > 1 || getComputedStyle(first).display === 'contents')) continue;
    place.style.cssText = 'width: 360px; min-width: 0; padding: 0;' + style;
    if (name === 'a row') first.style.flex = '1';
    // Some measure their place, and draw again
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
    // 2px: the border of a frame
    if (place.scrollWidth > 362) wrong.push('in ' + name + ' of 360px it is ' + place.scrollWidth + 'px wide');
  }
  place.style.cssText = own;
  return wrong;
})()`;

/**
 * Wider by their nature: what fills a window, what is as large as the app says, and the knob of a color
 * surface, which reaches over its edge.
 */
const WIDE =
  /^(?:components-applayout--|components-sidebar--(?:in-an-app|edge)|examples-|components-deviceframe--|components-picturebutton--|components-dragarea--board-of-columns|components-colorgroup--plane-and-hue)/u;

test('in a block, a grid and a row of 360px, in a window of 800px', async () => {
  const wrong = await onEachStory(async (page, id) =>
    WIDE.test(id) ? [] : page.view().evaluate<string[]>(IN_PLACES),
  );
  expect(wrong).toEqual([]);
}, 240_000);
