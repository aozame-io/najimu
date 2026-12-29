/** What the page is shown on. */
export type Device = 'phone' | 'tablet' | 'desktop';

/** What tells the device: `navigator` itself, or on a server the `User-Agent` of the request. */
export type DeviceSource = {
  readonly userAgent: string;
  /** An iPad says that it is a Mac. The fingers that it can feel at once tell them apart. */
  readonly maxTouchPoints?: number | undefined;
};

/**
 * Which device it is, by what the browser says about itself. The width of the window and a mouse or a
 * finger do not count, so the answer stays the same in a small window. What is not known is a `desktop`.
 */
export function deviceOf({ userAgent, maxTouchPoints = 0 }: DeviceSource): Device {
  if (userAgent.includes('iPad')) return 'tablet';
  if (userAgent.includes('Mobi')) return 'phone';
  // A tablet with Android leaves out `Mobile`
  if (userAgent.includes('Android')) return 'tablet';
  // No Mac has a touch screen
  return userAgent.includes('Macintosh') && maxTouchPoints > 1 ? 'tablet' : 'desktop';
}
