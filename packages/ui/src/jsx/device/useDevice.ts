import { useLayoutEffect, useState } from '#jsx';

import { deviceOf, UNKNOWN_DEVICE, type Device } from '../../shared/deviceOf';

/**
 * Whether the page is on a phone, a tablet or a desktop computer, and its system. It does not change with
 * the width of the window. A server knows no `navigator` and draws `initial`; the browser puts it right
 * before the page is painted again.
 */
export function useDevice(initial: Device = UNKNOWN_DEVICE): Device {
  const [device, setDevice] = useState(initial);
  useLayoutEffect(() => {
    setDevice(deviceOf(navigator));
  }, []);
  return device;
}
