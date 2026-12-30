/** The declarations of the packages, whose props have names that the errors of TypeScript say. */
import { describe, expect, test } from 'bun:test';

import { namedProps } from '../../scripts/library/namedProps';

describe('namedProps', () => {
  test('makes an interface of the props, with what stands before and after them as it was', () => {
    const before = '/** Of a dialog; `a = b`. */\n';
    const after = '\nexport declare function Dialog(props: DialogProps): Element;\n';
    const type =
      "Omit<SafeProps<'dialog'>, 'id' | 'title'> & {\n  /** Why; or `|` */\n  id: string;\n}";
    expect(namedProps(`${before}export type DialogProps = ${type};${after}`)).toBe(
      `${before}export interface DialogProps extends DialogPropsParts {}\ntype DialogPropsParts = ${type};${after}`,
    );
  });
  test('gives the parameters on', () => {
    const type =
      'export type ListProps<T extends { id: string } = Item, Id = (a: T) => void> = Look & {\n  items: T[];\n};';
    expect(namedProps(type)).toStartWith(
      'export interface ListProps<T extends { id: string } = Item, Id = (a: T) => void> extends ListPropsParts<T, Id> {}\ntype ListPropsParts<T extends',
    );
  });
  test.each([
    ['export type PagesProps = Look & ({ href: string } | { onChange: () => void });'],
    ['export type PagesProps = { a: 1 } | { b: 2 };'],
    ['export type SafeProps<T extends Tag> = ComponentProps<T> & Partial<Html>;'],
    ['export type Look = { size?: string };'],
    ["export { type PagesProps } from './pages.js';"],
  ])('leaves what cannot be one: %s', (type) => {
    expect(namedProps(type)).toBe(type);
  });
});
