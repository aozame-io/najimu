import { createElement, hydrate } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { useState } from 'preact/hooks';

import { createPage } from './page';

const Page = createPage(useState);
export const html = (): string => renderToString(createElement(Page, null));
export const start = (root: HTMLElement): void => {
  hydrate(createElement(Page, null), root);
};
