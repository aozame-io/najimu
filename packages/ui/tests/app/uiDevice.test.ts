/** Which device the page is on, by what browsers say about themselves. */
import { afterEach, describe, expect, test } from 'bun:test';

import { h, type VNode } from 'preact';
import { renderToString } from 'preact-render-to-string';

import { flush, setupDom } from '../../../../tests/support/dom';
import { clear, draw, one } from '../../../../tests/support/stage';
import { deviceOf, type Device } from '../../src/shared/deviceOf';

setupDom();
const ui = await import('../../src/jsx/index');

const SAFARI = 'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0';
const CHROME = 'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0';
const MAC_SAFARI = `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${SAFARI} Safari/605.1.15`;
const IPHONE = `Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) ${SAFARI} Mobile/15E148 Safari/604.1`;
const WINDOWS = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${CHROME} Safari/537.36`;
const ANDROID = `Mozilla/5.0 (Linux; Android 10; K) ${CHROME}`;

const KNOWN: [name: string, userAgent: string, maxTouchPoints: number, device: Device][] = [
  ['iPhone, Safari', IPHONE, 5, { type: 'phone', os: 'ios' }],
  ['Android phone, Chrome', `${ANDROID} Mobile Safari/537.36`, 5, { type: 'phone', os: 'android' }],
  [
    'Android phone, Firefox',
    'Mozilla/5.0 (Android 15; Mobile; rv:150.0) Gecko/150.0 Firefox/150.0',
    5,
    { type: 'phone', os: 'android' },
  ],
  ['iPad, Safari as it comes', MAC_SAFARI, 5, { type: 'tablet', os: 'ipados' }],
  [
    'iPad, the site for phones',
    `Mozilla/5.0 (iPad; CPU OS 18_6 like Mac OS X) ${SAFARI} Mobile/15E148 Safari/604.1`,
    5,
    { type: 'tablet', os: 'ipados' },
  ],
  ['Android tablet, Chrome', `${ANDROID} Safari/537.36`, 5, { type: 'tablet', os: 'android' }],
  [
    'Android tablet, Firefox',
    'Mozilla/5.0 (Android 15; Tablet; rv:150.0) Gecko/150.0 Firefox/150.0',
    5,
    { type: 'tablet', os: 'android' },
  ],
  ['Mac, Safari', MAC_SAFARI, 0, { type: 'desktop', os: 'macos' }],
  ['Windows', WINDOWS, 0, { type: 'desktop', os: 'windows' }],
  ['Windows with a touch screen', WINDOWS, 10, { type: 'desktop', os: 'windows' }],
  [
    'Chromebook with a touch screen',
    `Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) ${CHROME}`,
    10,
    { type: 'desktop', os: 'chromeos' },
  ],
  [
    'Linux',
    'Mozilla/5.0 (X11; Linux x86_64; rv:150.0) Gecko/20100101 Firefox/150.0',
    0,
    { type: 'desktop', os: 'linux' },
  ],
  [
    'a phone with another system',
    'Mozilla/5.0 (Mobile; rv:48.0) Gecko/48.0 KAIOS/3.0',
    5,
    { type: 'phone', os: 'other' },
  ],
  ['nothing said', '', 0, { type: 'desktop', os: 'other' }],
];

describe('deviceOf', () => {
  test.each(KNOWN)('%s', (_, userAgent, maxTouchPoints, device) => {
    expect(deviceOf({ userAgent, maxTouchPoints })).toEqual(device);
  });
  test('a server has only the user agent, where an iPad is a Mac', () => {
    expect(deviceOf({ userAgent: IPHONE })).toEqual({ type: 'phone', os: 'ios' });
    expect(deviceOf({ userAgent: MAC_SAFARI })).toEqual({ type: 'desktop', os: 'macos' });
  });
  test('the same device is the same object', () => {
    KNOWN.forEach(([, userAgent, maxTouchPoints]) => {
      const source = { userAgent, maxTouchPoints };
      expect(deviceOf(source)).toBe(deviceOf({ ...source }));
    });
  });
});

type Given = { initial?: Device };

describe('useDevice', () => {
  const real = { userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints };
  const pretend = (userAgent: string, maxTouchPoints: number): void => {
    Object.entries({ userAgent, maxTouchPoints }).forEach(([name, value]) => {
      Object.defineProperty(navigator, name, { configurable: true, value });
    });
  };
  afterEach(() => {
    clear();
    pretend(real.userAgent, real.maxTouchPoints);
  });
  const drawn: Device[] = [];
  const Shown = ({ initial }: Given): VNode => {
    const device = ui.useDevice(initial);
    drawn.push(device);
    return h('output', null, `${device.type} ${device.os}`);
  };

  test('says the device of the browser, whatever the server took it for', async () => {
    pretend(IPHONE, 5);
    draw<Given>(Shown, {});
    await flush();
    expect(one('output').textContent).toBe('phone ios');
    clear();
    pretend(MAC_SAFARI, 5);
    draw<Given>(Shown, { initial: { type: 'desktop', os: 'macos' } });
    await flush();
    expect(one('output').textContent).toBe('tablet ipados');
  });
  test('stays the same object when the component is drawn again', async () => {
    pretend(IPHONE, 5);
    draw<Given>(Shown, {});
    await flush();
    const before = drawn.at(-1);
    const count = drawn.length;
    draw<Given>(Shown, {});
    await flush();
    expect(drawn.length).toBe(count + 1);
    expect(drawn.at(-1)).toBe(before);
  });
  test('a server draws `initial`, and an unknown desktop without it', () => {
    expect(renderToString(h<Given>(Shown, {}))).toBe('<output>desktop other</output>');
    expect(renderToString(h<Given>(Shown, { initial: { type: 'phone', os: 'ios' } }))).toBe(
      '<output>phone ios</output>',
    );
  });
});
