/**
 * On every story, in small windows: a popup is whole in the window, wherever its button is. An app found one
 * that went out of a low window before the tests did.
 */
import { expect, test } from 'bun:test';

import { catalogPages, type CatalogPage } from './catalogPage';

const onEachStory = catalogPages();

const setWindow = (page: CatalogPage, width: number, height: number): Promise<unknown> =>
  page.view().cdp('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });

/** A phone, a phone on its side, and a low window. */
const WINDOWS = [
  [320, 480],
  [640, 300],
  [800, 420],
] as const;

/** For the page: `settle` waits until what changed is drawn and in its place. */
const SETTLE = `const settle = async () => {
  // The frameworks draw after the event, in a later task
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 10)));
  // Where they end is asked, not how they come there. One without an end cannot be brought to it
  document.getAnimations().forEach((one) => {
    if (one.effect?.getComputedTiming().endTime !== Infinity) one.finish();
  });
  await new Promise((r) => requestAnimationFrame(r));
};`;

/**
 * Presses all that opens something, and says which popup is not whole in the window. The examples have the
 * same buttons on many of their screens: there each is pressed once.
 */
const pressAll = (isExample: boolean): string => `(async () => {
  ${SETTLE}
  const OPENERS = '[aria-haspopup], [aria-expanded="false"], [popovertarget], button[commandfor], summary';
  const POPUPS = ':popover-open, dialog[open], [role="menu"], [role="listbox"]';
  const root = document.querySelector('#storybook-root');
  const shown = () => [...document.querySelectorAll(POPUPS)].filter((el) =>
    el.checkVisibility({ visibilityProperty: true }) && !el.parentElement.closest(POPUPS));
  const closeAll = async () => {
    document.querySelectorAll('dialog[open]').forEach((el) => el.close());
    document.querySelectorAll(':popover-open').forEach((el) => el.hidePopover());
    document.querySelectorAll('details[open]').forEach((el) => { el.open = false; });
    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
  };
  const pressed = (globalThis.najimuPressed ??= new Set());
  const wrong = [];
  let seen = 0;
  await closeAll();
  const count = root.querySelectorAll(OPENERS).length;
  // Rows of a long list have the same menu
  for (let at = 0; at < Math.min(count, 10); at += 1) {
    const opener = root.querySelectorAll(OPENERS)[at];
    if (!opener?.checkVisibility() || opener.disabled || opener.closest('[inert]')) continue;
    const name = [innerWidth, opener.className, opener.ariaLabel ?? opener.textContent].join(' ');
    if (${String(isExample)} && pressed.has(name)) continue;
    pressed.add(name);
    // At the end of the window, where there is the least room for what opens below it
    opener.scrollIntoView({ block: 'end', inline: 'nearest' });
    const before = new Set(shown());
    opener.click();
    await settle();
    for (const popup of shown()) {
      const { left, top, right, bottom, width, height } = popup.getBoundingClientRect();
      if (before.has(popup) || width === 0 || height === 0) continue;
      seen += 1;
      // A part of the page opened in its place, as in an accordion, goes on below the window
      const isInPage = getComputedStyle(popup).position === 'static' || getComputedStyle(popup).position === 'relative';
      if (!isInPage && (left < -1 || top < -1 || right > innerWidth + 1 || bottom > innerHeight + 1))
        wrong.push([opener.ariaLabel ?? opener.textContent.trim(), 'opens', popup.role ?? popup.localName, 'at', ...[left, top, right, bottom].map(Math.round)].join(' '));
    }
    if (document.documentElement.scrollWidth > innerWidth) wrong.push('the page is wider than the window');
    await closeAll();
  }
  return { wrong, seen };
})()`;

/** Which stories have an opener is asked first: most have none, and need no other window. */
const HAS_OPENER = `document.querySelector('#storybook-root :is([aria-haspopup], [aria-expanded="false"], [popovertarget], button[commandfor], summary)') !== null`;

test('320×480, 640×300 and 800×420: all of a popup is in the window', async () => {
  let seen = 0;
  const wrong = await onEachStory(async (page, id) => {
    const found: string[] = [];
    if (!(await page.view().evaluate<boolean>(HAS_OPENER))) return found;
    // oxlint-disable-next-line no-restricted-syntax -- 1 つのページで順に見る
    for (const [width, height] of WINDOWS) {
      // oxlint-disable-next-line no-await-in-loop -- 同上
      await setWindow(page, width, height);
      // oxlint-disable-next-line no-await-in-loop -- 同上
      const pressed = await page
        .view()
        .evaluate<{ wrong: string[]; seen: number }>(pressAll(id.startsWith('examples-')));
      seen += pressed.seen;
      found.push(...pressed.wrong.map((text) => `${String(width)}×${String(height)}: ${text}`));
    }
    await page.view().cdp('Emulation.clearDeviceMetricsOverride');
    return found;
  });
  expect(wrong).toEqual([]);
  // Else the names of what opens them have changed, and this looks at nothing
  expect(seen).toBeGreaterThan(300);
}, 240_000);
