/** The sample apps: where each is, what it is drawn with, and the look it starts in. */
import type { LookId } from './looks';

export const APPS = [
  { id: 'cafe', framework: 'React', look: 'latte' },
  { id: 'monitor', framework: 'React', look: 'console' },
  { id: 'watch', framework: 'React', look: 'slate' },
  { id: 'trip', framework: 'Preact', look: 'sea' },
  { id: 'radio', framework: 'Preact', look: 'neon' },
  { id: 'quiz', framework: 'React', look: 'pop' },
  { id: 'library', framework: 'hono/jsx', look: 'paper' },
] as const satisfies readonly { id: string; framework: string; look: LookId }[];

export type App = (typeof APPS)[number];
export type AppId = App['id'];

const REPO = 'https://github.com/aozame-io/najimu/tree/main/apps/samples';
const FOLDERS = { React: 'react', Preact: 'preact', 'hono/jsx': 'hono' } as const;

/** Where the code of an app is read. */
export const codeOf = ({ id, framework }: App): string => `${REPO}/${FOLDERS[framework]}/${id}`;
