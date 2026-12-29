/**
 * The tokens by purpose, and where each is used: the tables of the page "Tokens". A token added to
 * tokens/purpose.css gets a line here, and one in tokenUses.ts (tests/tokens.test.ts compares them).
 */
export const TOKENS = {
  color: {
    '--najimu-bg': 'The lowest ground, and the sidebar',
    '--najimu-surface': 'The surface that holds content: panels, menus, dialogs',
    '--najimu-surface-raised':
      'What lies on a surface: menus, dialogs, cards. A little lighter than the surface in the dark',
    '--najimu-surface-hover': 'Rows and buttons under the pointer, and quiet fills',
    '--najimu-border': 'Between areas, and around boxes',
    '--najimu-track':
      'What is not filled yet: the empty part of a progress bar, and where text or a picture will be',
    '--najimu-text': 'Main text',
    '--najimu-text-muted': 'Secondary text: hints, counts, table headings',
    '--najimu-accent': 'What is selected, on or focused, and links',
    '--najimu-accent-text':
      'Text in the accent color, and the focus line. Darker when the app chose a light color',
    '--najimu-accent-soft': 'Behind what is on, and the ring of a focused field',
    '--najimu-on-accent': 'Text and icons on the accent color',
    '--najimu-accent-hover-tint':
      'What is mixed into a filled button under the pointer: a gray, on which black and white text both have 4.5:1. For the components only',
    '--najimu-accent-lightness':
      "How light the app's own accent is as text. For the components only",
    '--najimu-accent-mark':
      'What shows by the accent color alone: switch, slider, progress. Darker when the app chose a pale color',
    '--najimu-on-accent-mark': 'Text and icons on it',
    '--najimu-accent-mark-lightness': 'How light the two above are made. For the components only',
    '--najimu-danger': 'Failed, broken, or a mistake in a field',
    '--najimu-danger-soft': 'Behind the text of a failure',
    '--najimu-on-danger': 'Text on a button filled with the danger color',
    '--najimu-success': 'Succeeded, done',
    '--najimu-success-soft': 'Behind the text of a success',
    '--najimu-warning': 'Needs a look, or is running',
    '--najimu-warning-soft': 'Behind the text of a warning',
    '--najimu-backdrop': 'The curtain behind a dialog',
  },
  part: {
    '--najimu-preview-bg': 'The canvas behind stories',
    '--najimu-bar-bg': 'The bar of the toolbar and the tabs',
    '--najimu-bar-text': 'Icons and tabs in the bar',
    '--najimu-bar-hover': 'The same under the pointer',
    '--najimu-bar-selected': 'The same when on',
    '--najimu-button-bg': 'Buttons',
    '--najimu-button-border': 'Frame of a button',
    '--najimu-switch-off': 'A switch that is off',
    '--najimu-switch-on': 'A switch that is on',
    '--najimu-switch-knob': 'Knob of a switch',
    '--najimu-input-bg': 'Fields',
    '--najimu-input-border': 'Frame of a field',
    '--najimu-input-text': 'Text in a field',
  },
  code: {
    '--najimu-code-comment': 'Comments',
    '--najimu-code-string': 'Strings',
    '--najimu-code-keyword': 'Keywords',
    '--najimu-code-number': 'Numbers',
    '--najimu-code-tag': 'Tags',
    '--najimu-code-attr': 'Attributes and properties',
  },
  text: {
    '--najimu-text-s': 'Labels, counts, code. No text is smaller',
    '--najimu-text-m': 'Plain text',
    '--najimu-text-l': 'Headings of dialogs and sections',
    '--najimu-text-xl': 'Headings of pages',
    '--najimu-text-2xl': 'Title of a docs page',
  },
  line: {
    '--najimu-line-height':
      'Height of a line of plain text, as a multiple of its size. Headings and code have their own',
  },
  weight: {
    '--najimu-weight-normal': 'Main text',
    '--najimu-weight-medium': 'Tabs, names, what is selected',
    '--najimu-weight-bold': 'Headings, also of tables',
  },
  font: {
    '--najimu-font':
      'All but code. Latin letters are in Geist, Japanese and Chinese in a font of the device',
    '--najimu-font-mono': 'Code, values, file names. Latin letters are in Geist Mono',
  },
  space: {
    '--najimu-space-2xs': 'Between things set close together, such as toolbar buttons',
    '--najimu-space-xs': 'Inside small things: badges, menu rows',
    '--najimu-space-s': 'Between an icon and its label',
    '--najimu-space-m': 'Between components. When in doubt, this one',
    '--najimu-space-l': 'Left and right in rows and table cells',
    '--najimu-space-xl': 'Inside boxes and dialogs',
    '--najimu-space-2xl': 'Around an empty state, between sections',
    '--najimu-space-3xl': 'Around a page',
  },
  icon: {
    '--najimu-icon-stroke': 'Width of the lines, on a grid of 16×16. It grows with the icon',
    '--najimu-icon-tone':
      'How strongly closed shapes are filled, from 0 to 1. 0.2 makes two-tone icons',
    '--najimu-icon-solid':
      '1 makes the icons solid: filled, with a heavier line. 0 keeps the line icons',
    '--najimu-icon-cap': 'Ends of the lines: round, or square for sharp icons',
    '--najimu-icon-join': 'Corners of the lines: round, or miter for sharp icons',
    '--najimu-icon-s': 'In a button with a label',
    '--najimu-icon-m': 'Alone, or in a row',
    '--najimu-icon-l': 'In a large component',
  },
  control: {
    '--najimu-control-s': 'Height of components in a row',
    '--najimu-control-m': 'Height of buttons, fields and rows',
    '--najimu-control-l': 'Height of toolbar buttons',
    '--najimu-control-xl': 'Height of buttons and fields with `size="l"`',
  },
  safe: {
    '--najimu-safe-top':
      'What a phone covers at the top: the notch. Zero unless the page has `viewport-fit=cover`',
    '--najimu-safe-bottom': 'At the bottom: the bar to swipe home',
    '--najimu-safe-start': 'At the side where a line starts, with the phone on its side',
    '--najimu-safe-end': 'At the side where a line ends',
  },
  radius: {
    '--najimu-radius-s': 'Buttons and rows',
    '--najimu-radius-m': 'Boxes, menus, dialogs',
    '--najimu-radius-input': 'Fields',
    '--najimu-radius-solid':
      'What is filled with ink: the main button, what is chosen. The corners of the n in the logo',
    '--najimu-radius-solid-s': 'The same on something small: a checked box, a count',
    '--najimu-radius-full': 'Round ends and dots',
  },
  shadow: {
    '--najimu-shadow-s': 'Knob of a switch',
    '--najimu-shadow-m': 'What floats above the page, such as menus',
  },
  layer: {
    '--najimu-layer-raised': 'Above what is beside it, such as a sticky table heading',
    '--najimu-layer-sticky': 'Bars above the content, and edges to drag',
    '--najimu-layer-menu': 'Menus',
    '--najimu-layer-popup': 'Menus opened from a row, above other menus',
  },
  motion: {
    '--najimu-motion-fast': 'Hover, switches, small turns',
    '--najimu-motion-slow': 'What appears or moves',
    '--najimu-motion-loop': 'What repeats while something runs (one round)',
    '--najimu-motion-wait': 'How long loading may take before anything says so',
  },
} as const satisfies Record<string, Record<`--najimu-${string}`, string>>;
