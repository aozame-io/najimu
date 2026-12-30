/** @jsxImportSource #jsx */
/* oxlint-disable react/no-danger, jsx-safety/no-html-string, no-script-url -- what may not be written is written here */
/**
 * What an app cannot write: each line below is an error of the types. `mise run typecheck` fails when one of
 * them is allowed again, since the comment before it then has nothing to expect. Without the types, as with
 * props out of data, nothing of it gets into the page either.
 */
import { afterEach, describe, expect, test } from 'bun:test';

import { setupDom } from '../../../tests/support/dom';
import { clear, draw, one } from '../../../tests/support/stage';

setupDom();
const ui = await import('../src/jsx/index');
const { Button, ButtonLink, Dialog, Link, SegmentedControl, Select, Switch, TextArea, TextField } =
  ui;

afterEach(clear);

const HTML = '<img src="x" id="injected">';
const html = { __html: HTML };

const WRITTEN: [string, () => unknown][] = [
  // @ts-expect-error -- HTML as a string
  ['Button', () => <Button dangerouslySetInnerHTML={html} />],
  // @ts-expect-error -- HTML as a string
  ['Button innerHTML', () => <Button innerHTML={HTML}>Save</Button>],
  [
    'ButtonLink',
    () => (
      // @ts-expect-error -- HTML as a string
      <ButtonLink href="/" dangerouslySetInnerHTML={html} />
    ),
  ],
  [
    'Link',
    () => (
      // @ts-expect-error -- HTML as a string
      <Link href="/" dangerouslySetInnerHTML={html} />
    ),
  ],
  // @ts-expect-error -- HTML as a string
  ['TextArea', () => <TextArea aria-label="x" dangerouslySetInnerHTML={html} />],
  // @ts-expect-error -- HTML as a string
  ['Select', () => <Select aria-label="x" dangerouslySetInnerHTML={html} />],
];

/** Those that are no danger, but the wrong part. */
export const wrong = [
  // @ts-expect-error -- `Choice` is for this
  () => <TextField aria-label="x" type="checkbox" />,
  // @ts-expect-error -- `Slider`
  () => <TextField aria-label="x" type="range" />,
  // @ts-expect-error -- `Button`
  () => <TextField aria-label="x" type="submit" />,
  // @ts-expect-error -- `value`
  () => <SegmentedControl label="x" items={[]} selected="a" />,
  () => (
    <Switch
      checked
      // @ts-expect-error -- it gives whether it is on, and no event
      onChange={(e: Event) => e.preventDefault()}
    >
      x
    </Switch>
  ),
];

describe('what gets past the types', () => {
  test.each(WRITTEN)('%s: no HTML gets into the page', (_, write) => {
    draw(write as never, {});
    expect(document.querySelector('#injected')).toBeNull();
    expect(document.body.innerHTML).not.toContain('injected');
  });
  test('a link or a dialog runs no script', () => {
    draw(Link, { href: 'javascript:alert(1)', children: 'x' } as never);
    expect(one('a').hasAttribute('href')).toBe(false);
    draw(ButtonLink, { href: 'JAVA\nSCRIPT:alert(1)', children: 'x' } as never);
    expect(one('a').hasAttribute('href')).toBe(false);
    draw(Dialog, { title: 'x', open: true, onClose: () => undefined, onclick: 'x()' } as never);
    expect(one('dialog').hasAttribute('onclick')).toBe(false);
  });
});

describe('what stands for itself', () => {
  test('a field that is needed says so in the language of the page, or in the words given', () => {
    const field = (required?: boolean | string): string => {
      draw(ui.FormField, {
        label: 'Name',
        required,
        children: (own: { required: boolean }) => String(own.required),
      } as never);
      return document.body.textContent;
    };
    expect(field()).toBe('Namefalse');
    expect(field(true)).toBe('NameRequiredtrue');
    expect(field('Needed')).toBe('NameNeededtrue');
  });
  test('progress without a value does not say how much is done', () => {
    draw(ui.Progress, { label: 'Loading' });
    expect(one('progress').hasAttribute('value')).toBe(false);
    draw(ui.Progress, { label: 'Loading', value: 0.5 });
    expect(one('progress').getAttribute('value')).toBe('0.5');
  });
  test('a segmented control can be switched off as a whole', () => {
    const items = ['a', 'b'].map((id) => ({ id, title: id }));
    draw(SegmentedControl, { label: 'x', items, disabled: true });
    const radios = [...document.querySelectorAll('input')];
    expect(radios.map((radio) => radio.disabled)).toEqual([true, true]);
  });
});
