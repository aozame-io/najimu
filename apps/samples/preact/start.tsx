/** @jsxImportSource preact */
import { render, type ComponentChildren } from 'preact';

import { Frame, type FrameProps } from './frame';

export function start(app: ComponentChildren, words: FrameProps['words'], into = '#app'): void {
  const container = document.querySelector(into);
  if (container !== null) render(<Frame words={words}>{app}</Frame>, container);
}
