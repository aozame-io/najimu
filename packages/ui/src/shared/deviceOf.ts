/** What the page is shown on. `type` says which `os` there can be. `other`: the browser names none of them. */
export type Device =
  | { readonly type: 'phone'; readonly os: 'ios' | 'android' | 'other' }
  | { readonly type: 'tablet'; readonly os: 'ipados' | 'android' }
  | {
      readonly type: 'desktop';
      readonly os: 'windows' | 'macos' | 'chromeos' | 'linux' | 'other';
    };

/** What tells the device: `navigator` itself, or on a server the `User-Agent` of the request. */
export type DeviceSource = {
  /** The `User-Agent` of the request, or `navigator.userAgent`. */
  readonly userAgent: string;
  /** An iPad says that it is a Mac. The fingers that it can feel at once tell them apart. */
  readonly maxTouchPoints?: number | undefined;
};

/** What is not known. */
export const UNKNOWN_DEVICE: Device = { type: 'desktop', os: 'other' };

const IPAD: Device = { type: 'tablet', os: 'ipados' };

/** The words in a user agent. The first that is there counts: a phone with Android says `Linux` too. */
const DEVICES: readonly (readonly [words: RegExp, device: Device])[] = [
  [/iPad/u, IPAD],
  [/iPhone/u, { type: 'phone', os: 'ios' }],
  // A tablet with Android leaves out `Mobile`
  [/Android.*Mobi/u, { type: 'phone', os: 'android' }],
  [/Android/u, { type: 'tablet', os: 'android' }],
  [/Mobi/u, { type: 'phone', os: 'other' }],
  [/Windows/u, { type: 'desktop', os: 'windows' }],
  [/Macintosh/u, { type: 'desktop', os: 'macos' }],
  [/CrOS/u, { type: 'desktop', os: 'chromeos' }],
  [/Linux/u, { type: 'desktop', os: 'linux' }],
];

/**
 * Which device it is, by what the browser says about itself. The width of the window and a mouse or a
 * finger do not count, so the answer stays the same in a small window. The same device is always the same
 * object, so it can be a dependency of an effect.
 */
export function deviceOf({ userAgent, maxTouchPoints = 0 }: DeviceSource): Device {
  // No Mac has a touch screen
  if (userAgent.includes('Macintosh') && maxTouchPoints > 1) return IPAD;
  return DEVICES.find(([words]) => words.test(userAgent))?.[1] ?? UNKNOWN_DEVICE;
}
