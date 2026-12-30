# Theming

Every color, size and font of Najimu is a CSS variable that begins with `--najimu-`. Change the variable, and
all components follow.

Try seven different looks on whole apps, and copy the code of the one you make, in the [sample apps](./samples.md).

## Light and dark

The theme is light, unless you give `UiProvider` another one: `dark`, or `system` to follow the setting of the device.
On paper it is always light.
Change it from anywhere inside with `useUi`, and save the choice in `onChange`:

```tsx file=src/ThemedApp.tsx
import { SegmentedControl, UiProvider, useUi, type Theme } from '@najimu/ui/react';

const THEMES: { id: Theme; title: string }[] = [
  { id: 'light', title: 'Light' },
  { id: 'dark', title: 'Dark' },
  { id: 'system', title: 'System' },
];
const saved = THEMES.find(({ id }) => id === localStorage.getItem('theme'))?.id ?? 'system';

function ThemeSwitch() {
  const { theme, setTheme } = useUi();
  return <SegmentedControl label="Theme" items={THEMES} value={theme} onChange={setTheme} />;
}

export function ThemedApp() {
  return (
    <UiProvider theme={saved} onChange={({ theme }) => localStorage.setItem('theme', theme)}>
      <ThemeSwitch />
    </UiProvider>
  );
}
```

Changing the theme draws no component again: only the CSS variables change.

### Pages drawn on a server

Write the theme on the `<html>` element too. The first paint is then already right, before any JavaScript has run:

```tsx nocheck
<html lang="en" data-najimu-theme={theme}>
  <body>
    <UiProvider theme={theme}>{children}</UiProvider>
  </body>
</html>
```

If people can choose the theme, the server has to know their choice. Save it in a cookie in `onChange`, for example. `system` needs
nothing of that kind.

### A part of the page

A `UiProvider` inside another one changes only what you give it. The background is yours to paint:

```tsx file=src/DarkPart.tsx live
import { Button, Heading, Stack, Switch, UiProvider } from '@najimu/ui/react';

const box = {
  padding: 'var(--najimu-space-xl)',
  background: 'var(--najimu-bg)',
  borderRadius: 'var(--najimu-radius-m)',
};

export default function DarkPart() {
  return (
    <UiProvider theme="dark">
      <div style={box}>
        <Stack>
          <Heading level={2}>Always dark</Heading>
          <Switch defaultChecked>Notifications</Switch>
          <Stack row>
            <Button emphasis="strong">Save</Button>
            <Button>Cancel</Button>
          </Stack>
        </Stack>
      </div>
    </UiProvider>
  );
}
```

### In a page with a theme of its own

The outermost `UiProvider` gives its theme and its `tokens` to the `<html>` element too, for the page behind your app. If you put only a few
parts of Najimu in a page that something else takes care of, turn that off with `page={false}`. The language, the words, the theme and the
tokens then reach what is in the provider, and nothing outside of it changes:

```tsx file=src/Meeting.tsx live
import { Calendar, ja, UiProvider } from '@najimu/ui/react';
import { useState } from 'react';

export default function Meeting() {
  const [day, setDay] = useState('2026-12-26');
  return (
    <UiProvider page={false} locale="ja-JP" words={{ ja }}>
      <Calendar value={day} onChange={setDay} />
    </UiProvider>
  );
}
```

Without a `theme`, the parts have the one around them: that of the `data-najimu-theme` on your page, or light if there is none. `useUi`
does not know that one, and says `light` until a theme is chosen with it.

### The top and the bottom of the page

A page inside the outermost `UiProvider` stops at its top and bottom. It does not bounce there, as pages do on a Mac and an iPhone, so nobody sees what lies
behind your app. Swiping sideways to the page before still works, and so does scrolling on from a page in an `<iframe>`. `page={false}` leaves the page
as it is.

On a phone, pulling the page down to load it again goes away with it. If your app needs that, bring both back in your CSS:

```css
html {
  overscroll-behavior-y: auto;
}
```

## Your own colors

Give `UiProvider` your `tokens`: colors, corners, spaces, shadows, sizes and fonts. A color is one value for both themes, or one for each:

```tsx file=src/OwnLook.tsx live
import { Button, Stack, Switch, UiProvider, type Tokens } from '@najimu/ui/react';

const tokens: Tokens = {
  accent: { light: '#0f7b4d', dark: '#5fd39f' },
  radius: 10,
  controlHeight: 36,
};

export default function OwnLook() {
  return (
    <UiProvider tokens={tokens}>
      <Stack row>
        <Button emphasis="strong">Save</Button>
        <Button>Cancel</Button>
        <Switch defaultChecked>Notifications</Switch>
      </Stack>
    </UiProvider>
  );
}
```

- What belongs to a color comes with it: the text on it (black or white, whichever has more contrast), the pale one behind text, and
  `accentText`, the accent dark or light enough to be read as text. Give one of them too, and yours is used.
- `radius`, `controlHeight` and `fontSize` are in px. The smaller and larger ones follow. `iconStyle` is the [style of the icons](./icons.md#styles): `'line'`, `'solid'` or `'duotone'`. `iconCorners: 'sharp'` makes them sharp, `iconStroke` is the width of their line, and `iconTone` is how strongly two-tone icons are filled, where 0.2 is not right.
- `space` is the space between components in px, 8 unless you set it, and all other spaces grow with it. `headingSize` is the size of page
  headings, `fontWeight` and `fontWeightBold` are how bold text and headings are.
- `lineHeight` is the height of a line of plain text, as a multiple of its size, 1.45 unless you set it. Headings, code and long texts keep their own.
- `surfaceRaised` is behind cards, menus, dialogs and buttons. Without it, it is made from your `surface`. `buttonBorder` is the frame of buttons. Without it, it is made from your `text` and `surfaceRaised`.
- `shadow` is the shadow of what floats, such as menus and dialogs, and `shadowSmall` the small one. Both take any `box-shadow`, or `'none'`.
- `chartColors: ['accent']` draws the first series of the [charts](./charts.md#colors) and maps in your main color. Add up to seven more colors
  for the other series.
- `track` is the empty part of a progress bar. It is made from the color of the text, so a strong `border` does not make an empty bar look full.
- A `UiProvider` inside keeps them, and changes only the tokens you give it.
- New tokens draw none of the components inside again. Keep the object outside the component, or in its state.

Where a color is the only sign, as in a switch or a slider, it has to stand out from the page by 3:1. A light yellow does not in the light theme, so
these parts use a darker shade of it, and in the dark theme a lighter one of a dark color. Buttons keep the color you gave.

The tokens are written in `style` attributes. If your Content-Security-Policy forbids them, use CSS.

### Colors that are dark

If your app has one set of colors at a time, and it is a dark one, give `theme="dark"` with it:

```tsx file=src/Night.tsx live
import { Button, Card, Muted, Stack, UiProvider, type Tokens } from '@najimu/ui/react';

const night: Tokens = {
  surfaceRaised: '#2b251c',
  buttonBorder: '#a08c68',
  text: '#f3ead9',
  textMuted: '#cdbfa5',
  accent: '#e8b44c',
};

export default function Night() {
  return (
    <UiProvider theme="dark" tokens={night}>
      <Card>
        <Stack>
          <Muted size="s">Changed yesterday</Muted>
          <Button>Change the clock</Button>
        </Stack>
      </Card>
    </UiProvider>
  );
}
```

With the light theme, dark colors look right only in part. The theme also decides the colors you did not give, how light the accent is as text, the
shadows, and `color-scheme`, which is what the browser draws itself: scrollbars and the lists of a `<select>`. Without a theme on `<html>`, the page has
`color-scheme: light`. A page drawn on a server needs `data-najimu-theme="dark"` on [its `<html>`](#pages-drawn-on-a-server) for that, and so does one with `page={false}`.

### In CSS

You can set the variables in your CSS instead, for light, for dark, and for `system` if you use it. Your CSS is not in a layer, so it wins:

```css
:root,
[data-najimu-theme] {
  --najimu-accent: #0f7b4d;
  --najimu-on-accent: #fff;
}

[data-najimu-theme='dark'] {
  --najimu-accent: #5fd39f;
  --najimu-on-accent: #0f1012;
}

@media (prefers-color-scheme: dark) {
  [data-najimu-theme='system'] {
    --najimu-accent: #5fd39f;
    --najimu-on-accent: #0f1012;
  }
}
```

`:root` alone is not enough: `UiProvider` sets the theme on an element of its own, whose values are nearer. Here nothing is worked out for
you: check 4.5:1 for `--najimu-on-accent` on `--najimu-accent`, and for `--najimu-accent-text` (the accent, unless you set it) on `--najimu-bg` and
`--najimu-surface`.

## The variables

Colors:

- `--najimu-bg`, `--najimu-surface`, `--najimu-surface-raised`, `--najimu-surface-hover`: the page, what lies on it, what
  lies higher, such as cards and menus (a little lighter in dark), and a row under the pointer
- `--najimu-text`, `--najimu-text-muted`: text, and text that only supports it
- `--najimu-border`: lines and the edges of boxes
- `--najimu-track`: what is not filled yet, such as the empty part of a progress bar
- `--najimu-accent`, `--najimu-accent-soft`, `--najimu-on-accent`, `--najimu-accent-text`: the main color, a pale one behind text, text on
  the main color, and the main color as text, which is the same unless you change it
- `--najimu-accent-mark`, `--najimu-on-accent-mark`: the main color where it is the only sign, as in a checkbox, and what lies on it
- `--najimu-success`, `--najimu-warning`, `--najimu-danger`, each with a `-soft` one: states. Not for decoration. `--najimu-on-danger` is the text on
  `--najimu-danger`
- `--najimu-button-bg`, `--najimu-button-border`, `--najimu-input-bg`, `--najimu-input-border`, `--najimu-input-text`,
  `--najimu-switch-on`, `--najimu-switch-off`, `--najimu-switch-knob`: one kind of control only

Sizes and type, the same in both themes:

- `--najimu-space-2xs` to `--najimu-space-3xl`: 2, 4, 6, 8, 12, 16, 24 and 32px
- `--najimu-text-s` to `--najimu-text-2xl`: 14, 16, 18, 26 and 36px
- `--najimu-line-height`: the height of a line of plain text, 1.45 times its size
- `--najimu-weight-normal`, `--najimu-weight-medium`, `--najimu-weight-bold`: 400, 600 and 600
- `--najimu-radius-s`, `--najimu-radius-m`, `--najimu-radius-input`, `--najimu-radius-full`: corners
- `--najimu-control-s`, `--najimu-control-m`, `--najimu-control-l`, `--najimu-control-xl`: the heights of controls, 28, 36, 40 and 44px
- `--najimu-shadow-s`, `--najimu-shadow-m`: shadows
- `--najimu-motion-fast`, `--najimu-motion-slow`, `--najimu-motion-loop`: how long things move. All are 0 for
  people who ask their system for less motion
- `--najimu-motion-wait`: how long loading may take before anything says so, 0.3s. It stays for people who ask for less motion

The [Najimu catalog](https://aozame-io.github.io/najimu/catalog/) shows all of them with their values, on
its page about tokens. `--najimu-base-*` are the raw colors behind these names. Do not use them: they change without notice.

Use the same variables in your own CSS, and your parts fit in with the components in both themes.

## Fonts

By default the font is the one of the system.

### The typeface of Najimu

Najimu has a typeface of its own: Geist and Geist Mono, with the Latin letters only, 43 KB for
both. Import it once, anywhere in your app:

```ts nocheck
import '@najimu/theme/fonts.css';
```

`--najimu-font` and `--najimu-font-mono` name these fonts first, so nothing else changes. Japanese and Chinese text stays in the
font of the system, or in a font that you load. An app that never imports the file carries no font.

### Your own fonts

To use your own, load it and give it as `font` and `fontMono` in the [tokens](#your-own-colors), or set the variables:

```css
:root {
  --najimu-font: 'Inter', 'Noto Sans JP', system-ui, sans-serif;
  --najimu-font-mono: 'JetBrains Mono', ui-monospace, monospace;
}
```

Name a font for each script your app shows. Inter, for one, has no Japanese or Chinese characters.

## Motion

Components move only to show where something came from or went:

- Dialogs, drawers and toasts come in and go out. Menus, lists of choices, popovers and tooltips come in, and go at once
- The mark of the selected tab or segment slides to the next one
- The rows of a `SortableList` and the toasts that stay glide to their new places
- A `Disclosure` opens and closes to its height, in browsers that can. `Progress` and `Meter` fill up to a new value

Nothing moves for people who ask their system for less motion. To turn it off for everyone, set the lengths to 0:

```css
:root {
  --najimu-motion-fast: 0s;
  --najimu-motion-slow: 0s;
}
```

A closed dialog or toast stays in the page for the 0.15 seconds in which it fades. In your tests, wait for it to go, for
example with `waitFor`. What opens can be found as visible at once.

## Change one component

Buttons, fields and most other controls take `size` (`s`, `m` or `l`) and `accent`. Links, tabs, progress bars, meters and calendars take
`accent` only:

```tsx file=src/OwnButtons.tsx live
import { Button, Stack, TextField } from '@najimu/ui/react';

export default function OwnButtons() {
  return (
    <Stack>
      <Stack row>
        <Button size="s">Small</Button>
        <Button>Medium</Button>
        <Button size="l" emphasis="strong">
          Large
        </Button>
        <Button emphasis="strong" accent={{ light: '#b3261e', dark: '#ffb4ab' }}>
          Another color
        </Button>
      </Stack>
      <TextField aria-label="City" size="l" style={{ maxWidth: '20rem' }} />
    </Stack>
  );
}
```

The text on the color is black or white by itself, as with `tokens`. Use another color to tell something, such as a brand to sign in with, and `tokens` for
the look of the app.

`className` and `style` are for the place of a component in your page, such as its width. With `accent`, `style` has to be an object.

Do not write CSS against the class names of the components themselves (`najimu-button-btn`). They are an inner detail
and can change in any version.
