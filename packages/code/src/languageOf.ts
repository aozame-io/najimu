// Apart from the languages: its types are in the package, and theirs would ask an app for highlight.js
import { BY_NAME } from './languages';

/** The language of a word such as `tsx`, or of a file name such as `Button.tsx`. Undefined for one we do not know. */
export function languageOf(name: string | undefined): string | undefined {
  if (name === undefined) return undefined;
  const whole = name.toLowerCase().split('/').at(-1) ?? '';
  return BY_NAME.get(whole) ?? BY_NAME.get(whole.slice(whole.lastIndexOf('.') + 1));
}
