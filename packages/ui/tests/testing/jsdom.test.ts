/** `@najimu/ui/testing` in jsdom, which has neither modal dialogs nor popovers. */
import { expect, test } from 'bun:test';

import { startJsdom } from '../../../../tests/support/lackingWindows';
import { testLackingDom } from './lackingDom';

startJsdom();
await testLackingDom();

test('names that a selector cannot hold are escaped as in a browser', () => {
  const ids = [':r1:', '1a', '-2', 'a b', '日本', 'a.b#c', '-'];
  ids.forEach((id) => {
    const el = document.createElement('i');
    el.id = id;
    document.body.append(el);
    expect(document.querySelector(`#${CSS.escape(id)}`)).toBe(el);
    el.remove();
  });
});
