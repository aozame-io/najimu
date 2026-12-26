/** @jsxImportSource react */
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';

import { Frame, type FrameProps } from './frame';

export function start(app: ReactNode, words: FrameProps['words']): void {
  const container = document.querySelector('#app');
  if (container !== null) createRoot(container).render(<Frame words={words}>{app}</Frame>);
}
