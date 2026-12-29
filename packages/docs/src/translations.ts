/**
 * Which original a translated page was made from: a comment at its end has the hash of that text. Once only the
 * original changes, they no longer match, and the site says so on top of the page.
 */
import { createHash } from 'node:crypto';

const MARK = /<!-- translated from: ([0-9a-f]{12}) -->$/u;

const sourceHash = (source: string): string =>
  createHash('sha256').update(source).digest('hex').slice(0, 12);

export const isCurrent = (source: string, translation: string): boolean =>
  MARK.exec(translation.trimEnd())?.[1] === sourceHash(source);

/** The same for a project that may not use the mark: a page without it says nothing of how old it is. */
export const isBehind = (source: string, translation: string): boolean =>
  MARK.test(translation.trimEnd()) && !isCurrent(source, translation);

/** Marks a page as translated from the original as it is now. */
export const stamp = (source: string, translation: string): string =>
  `${translation.trimEnd().replace(MARK, '').trimEnd()}\n\n<!-- translated from: ${sourceHash(source)} -->\n`;
