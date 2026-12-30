/** A large stage with something beside it, which can be closed and opened again. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { flush, setupDom } from '../../../tests/support/dom';
import { all, clear, draw, named, one } from '../../../tests/support/stage';

setupDom();
const ui = await import('../src/index');
const { jsx } = await import('../../../tests/support/preact');

afterEach(clear);

const field = jsx('input', { 'aria-label': 'Message' });
const grid = (): string => one('.najimu-grid').className;
const aside = (): HTMLElement => one('section');
const opener = (): HTMLElement => one('.najimu-open button');

describe('a stage', () => {
  test('alone it is the stage and what is below', () => {
    draw(ui.StageLayout, { stage: 'Video', children: 'About', className: 'mine' });
    expect(one('.najimu-stage-layout').className).toBe('najimu-stage-layout mine');
    expect([grid(), one('.najimu-stage').textContent, one('.najimu-below').textContent]).toEqual([
      'najimu-grid',
      'Video',
      'About',
    ]);
    expect(all('section, button')).toHaveLength(0);
  });
  test('an aside that the app leaves out for now is none', () => {
    draw(ui.StageLayout, { stage: 'Video', aside: false });
    expect(all('section, button')).toHaveLength(0);
  });
  test('what is beside it is a named region, and `wide` is the theater view', () => {
    draw(ui.StageLayout, { stage: 'Video', aside: field, asideLabel: 'Chat', wide: true });
    expect([aside().getAttribute('aria-label'), aside().hidden]).toEqual(['Chat', false]);
    expect(grid()).toBe('najimu-grid has-aside is-wide');
    expect(all('.najimu-open')).toHaveLength(0);
  });
  test('without a label it has one in the language of the page', () => {
    draw(ui.StageLayout, { stage: 'Video', aside: field });
    expect(aside().getAttribute('aria-label')).toBe('Side panel');
  });
  test('closed and opened, it keeps what was typed, and the focus goes along', async () => {
    const onAsideOpenChange = mock<(open: boolean) => void>(() => {});
    draw(ui.StageLayout, { stage: 'Video', aside: field, asideLabel: 'Chat', onAsideOpenChange });
    await flush(60);
    const input = one('input') as HTMLInputElement;
    input.value = 'A draft';
    named('Close').focus();
    named('Close').click();
    await flush(120);
    expect([grid(), aside().hidden]).toEqual(['najimu-grid', true]);
    expect(document.activeElement).toBe(opener());
    expect([
      opener().textContent,
      opener().getAttribute('aria-expanded'),
      opener().getAttribute('aria-controls'),
    ]).toEqual(['Chat', 'false', aside().id]);
    opener().click();
    await flush(120);
    expect(aside().hidden).toBe(false);
    expect(document.activeElement).toBe(named('Close'));
    expect([one('input') === input, input.value]).toEqual([true, 'A draft']);
    expect(onAsideOpenChange.mock.calls).toEqual([[false], [true]]);
  });
  test('it can begin closed, and takes no focus by itself', async () => {
    draw(ui.StageLayout, { stage: 'Video', aside: field, defaultAsideOpen: false });
    await flush(60);
    expect(aside().hidden).toBe(true);
    expect(document.activeElement).toBe(document.body);
  });
  test('where the app keeps it, only the app opens and closes it', async () => {
    const onAsideOpenChange = mock<(open: boolean) => void>(() => {});
    const props = { stage: 'Video', aside: field, onAsideOpenChange };
    draw(ui.StageLayout, { ...props, asideOpen: true });
    named('Close').click();
    await flush(60);
    expect([aside().hidden, onAsideOpenChange.mock.calls]).toEqual([false, [[false]]]);
    draw(ui.StageLayout, { ...props, asideOpen: false });
    await flush(60);
    expect(aside().hidden).toBe(true);
  });
});
