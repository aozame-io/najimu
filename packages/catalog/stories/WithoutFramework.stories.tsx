/** @jsxImportSource #jsx */
import {
  clipboard,
  grid,
  palette,
  pointer,
  reload,
  ruler,
  search,
  trash,
} from '@najimu/icons/drawings';
import { search as searchSolid, trash as trashSolid } from '@najimu/icons/drawings/solid';
import {
  badge,
  button,
  choice,
  choices,
  dot,
  drawing,
  empty,
  errorBox,
  h,
  icon,
  logList,
  logName,
  logText,
  muted,
  panelHeader,
  selectField,
  switchField,
  textArea,
  textField,
  toolButton,
  toolMenu,
  TONES,
  toolSelect,
  toolSeparator,
  type Child,
} from '@najimu/ui/dom';
import type { Meta, StoryObj } from '@soroe/soroe';
import { expect, fn, screen } from '@soroe/soroe/test';

import { inEnglish } from './language';

import s from './layout.module.css';

type Args = { onClick: () => void; onChange: (value: unknown) => void };

/** Puts the elements on the page: the catalog draws with Preact, and these parts do not need it. */
const show = (...children: Child[]) => {
  const row = h('div', { class: s['row'] }, ...children);
  return <div ref={(box: HTMLDivElement | null) => box?.replaceChildren(row)} />;
};

/**
 * `@najimu/ui/dom` has the small parts as functions that return an element. They look like the
 * components of the same name, and need no framework.
 *
 * - The props come first, then what is in it: `button({ emphasis: 'strong' }, 'Save')`
 * - A function draws once. When something changes, change the element or replace it
 * - In an app with React, Preact or hono/jsx, use the components
 */
const meta: Meta<Args> = {
  title: 'Components/Without a framework',
  parameters: { place: 'center' },
  args: { onClick: fn(), onChange: fn() },
};
export default meta;

export const Buttons: StoryObj<Args> = {
  render: ({ onClick }) =>
    show(
      button({ emphasis: 'strong', onClick }, 'Save'),
      button({ onClick }, icon(drawing(trash, trashSolid)), 'Clear'),
      button({ emphasis: 'quiet', onClick }, 'Cancel'),
      button({ disabled: true, onClick }, 'Send'),
    ),
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  }),
};

export const Tones: StoryObj<Args> = {
  render: () =>
    show(
      ...TONES.map((tone) => badge({ tone }, tone)),
      ...TONES.map((tone) => h('span', null, dot({ tone }), ' ', tone)),
    ),
};

export const Fields: StoryObj<Args> = {
  render: ({ onChange }) =>
    show(
      textField({ 'aria-label': 'Name', value: 'Dana' }),
      textArea({ 'aria-label': 'Data', code: true, invalid: true, value: '{ "a": ' }),
      selectField({ 'aria-label': 'Size' }, h('option', null, 'Small'), h('option', null, 'Large')),
      switchField({ checked: false, onChange }, 'Autoplay'),
      choices(
        { role: 'radiogroup', label: 'Language', inline: true },
        choice({ type: 'radio', name: 'language', checked: true, onChange }, 'English'),
        choice({ type: 'radio', name: 'language', checked: false, onChange, lang: 'ja' }, '日本語'),
      ),
    ),
  play: inEnglish(async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('textbox', { name: 'Data' })).toBeInvalid();
    await userEvent.click(canvas.getByRole('switch', { name: 'Autoplay' }));
    await userEvent.click(canvas.getByRole('radio', { name: '日本語' }));
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  }),
};

export const Failure: StoryObj<Args> = {
  render: () => show(errorBox({ alert: true }, 'Error: expected "1"\nReceived: "0"')),
};

export const Empty: StoryObj<Args> = {
  render: ({ onClick }) =>
    show(
      empty(
        {
          icon: drawing(search, searchSolid),
          title: 'No results',
          actions: button({ onClick }, 'Clear the search'),
        },
        'Look for another word.',
      ),
    ),
};

export const Tools: StoryObj<Args> = {
  parameters: { docs: { story: { inline: false, height: '200px' } } },
  render: ({ onClick, onChange }) =>
    show(
      toolButton({ icon: drawing(reload), label: 'Reload', onClick }),
      toolButton({ icon: drawing(grid), label: 'Grid', pressed: true, onClick }),
      toolButton({ icon: drawing(ruler), label: 'Measure', disabled: true, onClick }),
      toolSeparator(),
      toolSelect({
        label: 'Theme',
        prefix: icon(drawing(palette)),
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        value: 'light',
        onChange,
      }),
      toolMenu({
        icon: drawing(pointer),
        label: 'States',
        items: [
          { id: 'hover', title: ':hover', checked: true },
          { id: 'focus', title: ':focus', checked: false },
        ],
        onToggle: onChange,
      }),
    ),
  play: inEnglish(async ({ canvas, canvasElement, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Theme: Light' }));
    // The list hangs on <body>, outside the story
    await userEvent.click(screen.getByRole('option', { name: 'Dark' }));
    await expect(args.onChange).toHaveBeenCalledWith('dark');
    const summary = canvasElement.querySelector('summary');
    if (summary === null) throw new Error('no menu');
    await userEvent.click(summary);
    await userEvent.click(canvas.getByRole('checkbox', { name: ':focus' }));
    await expect(args.onChange).toHaveBeenCalledWith('focus', true);
  }),
};

export const Panel: StoryObj<Args> = {
  render: ({ onClick }) =>
    show(
      h(
        'section',
        { 'aria-label': 'Calls' },
        panelHeader(muted('1 call'), button({ onClick }, 'Clear')),
        logList(h('li', null, logName('onClick'), logText('{"type":"click"}'))),
      ),
    ),
};

export const Icons: StoryObj<Args> = {
  render: () => show(...(['s', 'm', 'l'] as const).map((size) => icon(drawing(clipboard), size))),
};
