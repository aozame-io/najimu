/** Which key in the field of a chat sends the message. */
import { isInConversion } from '../../shared/keys';

/** What is used of a key event, which each framework types in its own way. */
export type SendKey = {
  key: string;
  /** Deprecated in browsers, and still the only thing that tells a conversion in Safari. */
  keyCode: number;
  isComposing: boolean;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
};

/** A key event of any of the frameworks: React has `isComposing` only on the event of the browser. */
export type KeyOf = Omit<SendKey, 'isComposing'> & {
  isComposing?: boolean;
  nativeEvent?: { isComposing: boolean };
};

export const sendKeyOf = (e: KeyOf): SendKey => ({
  key: e.key,
  keyCode: e.keyCode,
  isComposing: e.nativeEvent?.isComposing ?? e.isComposing ?? false,
  altKey: e.altKey,
  ctrlKey: e.ctrlKey,
  metaKey: e.metaKey,
  shiftKey: e.shiftKey,
});

/** `enter`: Enter sends, Shift+Enter is a new line. `mod-enter`: only Ctrl or ⌘ with Enter sends. */
export type SendOn = 'enter' | 'mod-enter';

/**
 * Whether the key sends. The Enter that ends a conversion never does. On a keyboard on the screen Enter is a new line, since there is no Shift+Enter there.
 */
export function sends(e: SendKey, sendOn: SendOn, isOnScreen: boolean): boolean {
  if (e.key !== 'Enter' || isInConversion(e)) return false;
  if (e.ctrlKey || e.metaKey) return true;
  if (sendOn === 'mod-enter' || isOnScreen) return false;
  return !e.shiftKey && !e.altKey;
}

/** Whether typing is done on the screen: a phone or a tablet without a keyboard. */
export const typesOnScreen = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(hover: none) and (pointer: coarse)').matches;
