/** The looks a button can have besides its tone, and what a choice passes on to its input. */
import { describe, expect, test } from 'bun:test';

import { setupDom } from '../../../../tests/support/dom';
import type { ComponentChildren } from '../../../../tests/support/preact';

setupDom();
const { jsx, render } = await import('../../../../tests/support/preact');
const ui = await import('../../src/jsx/index');

function draw(view: ComponentChildren): HTMLElement {
  const box = document.createElement('div');
  render(view, box);
  return box.firstElementChild as HTMLElement;
}
const looks = (...views: ComponentChildren[]): string[] =>
  views.map((view) => draw(view).className.replaceAll('najimu-', ''));
const nothing = (): void => undefined;
const children = 'text';

describe('buttons and choices', () => {
  test('a quiet button and a small one say so, with any tone, and as a link or a toggle', () => {
    const { Button, ButtonLink, ToggleButton } = ui;
    expect(
      looks(
        jsx(Button, { emphasis: 'quiet', children }),
        jsx(Button, { size: 's', emphasis: 'strong', children }),
        jsx(Button, { emphasis: 'quiet', size: 's', className: 'mine', children }),
        jsx(ButtonLink, { href: '/', emphasis: 'quiet', size: 's', children }),
        jsx(ToggleButton, { pressed: true, onChange: nothing, emphasis: 'quiet', children }),
      ),
    ).toEqual([
      'btn is-quiet',
      'btn is-strong look is-s',
      'btn is-quiet look is-s mine',
      'btn is-quiet look is-s',
      'btn is-quiet toggle',
    ]);
  });

  test('a choice hands the rest of its attributes to the input, and its title to the label', () => {
    const label = draw(
      jsx(ui.Choice, {
        type: 'checkbox',
        checked: true,
        disabled: true,
        title: 'Why',
        className: 'mine',
        'aria-label': 'Named',
        children,
      }),
    );
    expect([label.title, label.className]).toEqual(['Why', 'najimu-option mine']);
    const input = label.querySelector('input');
    expect([input?.title, input?.getAttribute('aria-label'), input?.type]).toEqual([
      '',
      'Named',
      'checkbox',
    ]);
    expect(input?.disabled).toBe(true);
  });
});
