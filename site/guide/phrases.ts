/** 短い文の中の印を、要素にする。 */
import { Fragment, h, type JSX } from 'preact';

/** `<wbr>` は、折り返してよい所 */
export const breakable = (text: string): JSX.Element[] =>
  text
    .split('<wbr>')
    .map((part, i) => h(Fragment, { key: part }, i === 0 ? null : h('wbr', {}), part));

/** `…` をコードにする */
export const withCode = (text: string): JSX.Element[] =>
  text.split('`').map((part, i) => h(i % 2 === 1 ? 'code' : Fragment, { key: part }, part));
