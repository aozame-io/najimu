import { useLayoutEffect, useState } from '#jsx';

import { deviceOf, type Device } from '../../src/deviceOf';

/**
 * Whether the page is on a phone, a tablet or a desktop computer. It does not change with the width of
 * the window. A server knows no `navigator` and draws `initial`; the browser puts it right before the
 * page is painted again.
 */
export function useDevice(initial: Device = 'desktop'): Device {
  const [device, setDevice] = useState(initial);
  useLayoutEffect(() => {
    setDevice(deviceOf(navigator));
  }, []);
  return device;
}
