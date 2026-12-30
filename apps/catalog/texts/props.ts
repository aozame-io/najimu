/**
 * The descriptions of the props in Japanese and Chinese, by the comment in the source in one line: a file in
 * props/<package>/ for each source file. One that is not there shows in English.
 */
import { gather } from './gather';

export const PROPS: Readonly<Record<string, Readonly<Record<string, string>>>> = gather(
  import.meta.glob('./props/*/*.ts', { eager: true }),
);
