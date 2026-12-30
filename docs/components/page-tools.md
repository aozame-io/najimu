# Tools for looking at a page

Beside `@najimu/ui`, the code on this page needs `@najimu/devtools`; see [Packages](../install.md#packages).

`PageTools` is a bar for the preview of an app: whoever reviews it can measure the page, see the styles in use, pick a color, and see the
page as others will. They are the tools of Soroe's catalog, for a whole app. Nothing has to be installed in the browser, so they work on
the phone of a designer too.

## The bar

```tsx file=src/Preview.tsx live=300
import { PageTools } from '@najimu/devtools/react';
import { Card, Heading, Stack } from '@najimu/ui/react';

export default function Preview() {
  return (
    <Stack>
      <PageTools />
      <Card>
        <Heading level={2}>Your order is on its way</Heading>
        <p>It arrives on Friday between nine and twelve.</p>
      </Card>
    </Stack>
  );
}
```

- **Measure** shows the margin, border, padding and size of the element under the pointer. Drag to measure any distance, or hold
  <kbd>Alt</kbd> and move to another element for the gap between the two. Press a ruler to put a guide line there
- **Inspect styles** shows the font, the colors with their contrast, the spacing and the CSS variables of the element under the pointer
- **Pick a color** gives the color as HEX, RGB and OKLCH to copy, and the CSS variables that have it
- **How it looks** shows the page in the light or dark color scheme, with larger text, with less motion, with more contrast, with its
  print styles, with slower animations, or the way someone with another vision sees it

`tools` chooses which of them are there, and `onPick` tells the app which color was picked. All is put back once the bar goes.

The tools are for the people who make the app. Show them where only those look, for example:

```tsx nocheck
const PageTools = lazy(() => import('./PageTools'));

{
  import.meta.env.MODE === 'preview' ? <PageTools /> : null;
}
```

<!-- props: PageTools PickedColor -->

## Without a framework

`@najimu/devtools/page` has the same tools without the bar or a framework. Each starts with a call:

```ts nocheck
import { emulatePage, inspectPage, measurePage, pickColor } from '@najimu/devtools/page';

const stopMeasuring = measurePage();
stopMeasuring();

const stopInspecting = inspectPage();
stopInspecting();

button.addEventListener('click', async () => {
  const picked = await pickColor();
  if (picked !== undefined) console.log(picked.hex);
});

const page = emulatePage();
page.apply({ colorScheme: 'dark', textScale: 1.5, vision: 'deuteranopia' });
page.stop();
```

- Buttons of your own that turn a tool on need `data-najimu-tools` on them or on an element around them. The tools then leave them alone
- `variablesWith` finds the CSS variables that have a color, and `formatColor` writes a color as HEX, RGB or OKLCH
- The tools speak English. `words` has other words by the English text: `measurePage({ words: { Close: '閉じる' } })`

## Tools of your own

The calls above are made of smaller parts, for a tool that has its own buttons, or that is turned on and off many times:

```ts file=src/ownTools.ts
import {
  createHoverOverlay,
  createInspector,
  createRulers,
  describeBoxes,
  pickPixel,
  pointAtColor,
  RULER_SIZE,
} from '@najimu/devtools/page';

export const inspector = createInspector();
inspector.enable();
inspector.disable();

// The boxes that Measure draws, and the rulers beside them
const boxes = createHoverOverlay({
  label: describeBoxes,
  inset: RULER_SIZE + 4,
  onDraw: (target) => rulers.shade(target),
});
const rulers = createRulers({ onPause: boxes.setPaused });
export const measure = (isOn: boolean) =>
  [boxes, rulers].forEach((tool) => (isOn ? tool.enable() : tool.disable()));

export async function pick() {
  const color = await pickPixel();
  if (color === 'unsupported') return (await pointAtColor())?.color;
  return color === 'none' ? undefined : color;
}
```

- `createInspector`, `createRulers` and `createHoverOverlay` give something to `enable` and `disable`. `label` says what stands beside the
  element, and `elementAt` finds the element at a point, also inside shadow roots
- `createInspector({ labelDelay: 500 })` shows the boxes of an element at once, and its styles after half a second. With `'off'` there are only
  the boxes, for a page that shows the styles in a panel of its own. `setLabelDelay` changes it while the inspector is on. `createHoverOverlay` has both too
- `pickPixel` only opens the eyedropper of the browser, and `pointAtColor` only reads the color of an element. `pickColor` is both. A page
  that opens the eyedropper for another one in an `<iframe>` needs them apart
- `sameColor` compares two colors, and `contrastWith` tells how well one is read on the other
- `canvasScale` is how large a pixel of this page is on the screen, in a frame that is drawn smaller

`VISION` has the CSS `filter` for each kind of vision, for a part of the page instead of all of it. The filters are in
`VISION_FILTER_DEFS`, which has to be in the page once:

```ts file=src/seeAs.ts
import { VISION, VISION_FILTER_DEFS, type Vision } from '@najimu/devtools/page';

document.body.insertAdjacentHTML('beforeend', VISION_FILTER_DEFS);

export const seeAs = (el: HTMLElement, vision: Vision) => {
  el.style.filter = VISION[vision];
};
```

## What to know

- Any pixel can be picked in Chrome and Edge on a computer. In other browsers it is the color of the element that is pressed, so not one
  inside a picture or a gradient
- The dark color scheme works for styles that follow the device (`prefers-color-scheme`). A page with a switch of its own keeps that
- A larger text size changes what is written in `rem`, `em` or `%`, as the setting of a browser does
- The browser does not let a page read style sheets of another origin, so their variables and media queries are left out
- What is inside an `<iframe>` is not looked at
