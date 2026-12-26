/** Which scripts of a React package run in the browser. */
import { basename } from 'node:path';

/**
 * Whether a file is for the browser: in a React framework with server components, those with hooks,
 * handlers or a context are. The words have functions in them, which a server component may only hand on
 * by reference. A plain function (`todayIn`) stays one that a server component can call, and what makes
 * the tags and the picture of a shared link runs on the server.
 */
export function isClient(path: string, text: string): boolean {
  const name = basename(path);
  if (/^share[A-Z]\w*\.tsx$/u.test(name)) return false;
  return (
    name.endsWith('.tsx') ||
    /^words(?:[A-Z]\w*)?\.ts$/u.test(name) ||
    /^import (?!type )[^;]* from '#jsx'/mu.test(text)
  );
}
