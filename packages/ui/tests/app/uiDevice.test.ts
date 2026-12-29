/** Which device the page is on, by what browsers say about themselves. */
import { afterEach, describe, expect, test } from 'bun:test';

import { h, type VNode } from 'preact';
import { renderToString } from 'preact-render-to-string';

import { flush, setupDom } from '../../../../tests/dom';
import { clear, draw, one } from '../../../../tests/stage';
import { deviceOf, type Device } from '../../src/deviceOf';

setupDom();
const ui = await import('../../jsx/index');

const SAFARI = 'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0';
const CHROME = 'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0';
const MAC_SAFARI = `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${SAFARI} Safari/605.1.15`;
const IPHONE = `Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) ${SAFARI} Mobile/15E148 Safari/604.1`;
const WINDOWS = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${CHROME} Safari/537.36`;
const ANDROID = `Mozilla/5.0 (Linux; Android 10; K) ${CHROME}`;

const KNOWN: [name: string, userAgent: string, maxTouchPoints: number, device: Device][] = [
  ['iPhone, Safari', IPHONE, 5, 'phone'],
  ['Android phone, Chrome', `${ANDROID} Mobile Safari/537.36`, 5, 'phone'],
  [
    'Android phone, Firefox',
    'Mozilla/5.0 (Android 15; Mobile; rv:150.0) Gecko/150.0 Firefox/150.0',
    5,
    'phone',
  ],
  ['iPad, Safari as it comes', MAC_SAFARI, 5, 'tablet'],
  [
    'iPad, the site for phones',
    `Mozilla/5.0 (iPad; CPU OS 18_6 like Mac OS X) ${SAFARI} Mobile/15E148 Safari/604.1`,
    5,
    'tablet',
  ],
  ['Android tablet, Chrome', `${ANDROID} Safari/537.36`, 5, 'tablet'],
  [
    'Android tablet, Firefox',
    'Mozilla/5.0 (Android 15; Tablet; rv:150.0) Gecko/150.0 Firefox/150.0',
    5,
    'tablet',
  ],
  ['Mac, Safari', MAC_SAFARI, 0, 'desktop'],
  ['Windows', WINDOWS, 0, 'desktop'],
  ['Windows with a touch screen', WINDOWS, 10, 'desktop'],
  [
    'Chromebook with a touch screen',
    `Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) ${CHROME}`,
    10,
    'desktop',
  ],
  ['Linux', 'Mozilla/5.0 (X11; Linux x86_64; rv:150.0) Gecko/20100101 Firefox/150.0', 0, 'desktop'],
  ['nothing said', '', 0, 'desktop'],
];

describe('deviceOf', () => {
  test.each(KNOWN)('%s', (_, userAgent, maxTouchPoints, device) => {
    expect(deviceOf({ userAgent, maxTouchPoints })).toBe(device);
  });
  test('a server has only the user agent, where an iPad is a Mac', () => {
    expect(deviceOf({ userAgent: IPHONE })).toBe('phone');
    expect(deviceOf({ userAgent: MAC_SAFARI })).toBe('desktop');
  });
});

type Given = { initial?: Device };

describe('useDevice', () => {
  const shown = { userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints };
  const pretend = (userAgent: string, maxTouchPoints: number): void => {
    Object.defineProperty(navigator, 'userAgent', { configurable: true, value: userAgent });
    Object.defineProperty(navigator, 'maxTouchPoints', {
      configurable: true,
      value: maxTouchPoints,
    });
  };
  afterEach(() => {
    clear();
    pretend(shown.userAgent, shown.maxTouchPoints);
  });
  const Shown = ({ initial }: Given): VNode => h('output', null, ui.useDevice(initial));

  test('says the device of the browser, whatever the server took it for', async () => {
    pretend(IPHONE, 5);
    draw<Given>(Shown, {});
    await flush();
    expect(one('output').textContent).toBe('phone');
    clear();
    pretend(MAC_SAFARI, 5);
    draw<Given>(Shown, { initial: 'desktop' });
    await flush();
    expect(one('output').textContent).toBe('tablet');
  });
  test('a server draws `initial`, and a desktop without it', () => {
    expect(renderToString(h<Given>(Shown, {}))).toBe('<output>desktop</output>');
    expect(renderToString(h<Given>(Shown, { initial: 'phone' }))).toBe('<output>phone</output>');
  });
});
