/** @jsxImportSource preact */
/** ブラウザーで最初に動く所。ビルドが描いた HTML に動きを付ける。 */
import { hydrate, render } from 'preact';

import { LOCALES } from '../locales';
import { Guide } from './guide';
import { readPage } from './navigation';
import { NotFound } from './notFound';
import { NOT_FOUND, ROOT } from './page';

// 本文に付けるクラス（site/guide/markdown.ts）。トークンと書体は site/guide/bundle.ts が足す
import '../../packages/markdown/src/markdown.module.css';
import './colors.css';
import './frame.css';
import './guide.css';

const root = document.querySelector<HTMLElement>(`#${ROOT}`);
const base = document.body.dataset[NOT_FOUND];
if (root !== null && base !== undefined) {
  const code = location.pathname.split('/').find((part) => Object.hasOwn(LOCALES, part));
  document.documentElement.lang = code ?? 'en';
  // 言語が変わることがあるので、ビルドの描いたものは使わずに描く
  root.replaceChildren();
  render(<NotFound base={base} code={code} />, root);
} else if (root !== null) {
  hydrate(<Guide first={readPage(document)} />, root);
}
