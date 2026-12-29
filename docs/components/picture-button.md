# Save a part of the page as a picture

Beside `@najimu/ui`, the code on this page needs `@najimu/devtools`; see [Packages](../install.md#packages).

`PictureButton` saves an element of the page as a picture, or copies it: a chart for a report, a card to share. The picture is made in
the browser, and nothing is sent.

## The button

```tsx file=src/Report.tsx live=300
import { PictureButton } from '@najimu/devtools/react';
import { Card, Heading, Stack } from '@najimu/ui/react';

export default function Report() {
  return (
    <Stack>
      <div id="report">
        <Card>
          <Heading level={2}>Seats sold this week</Heading>
          <p>201 of 300</p>
        </Card>
      </div>
      <PictureButton target="#report" name="seats" margin={16} />
    </Stack>
  );
}
```

- **PNG** and **WebP** look like the page. They have two pixels for one of the page, which `scale` changes. Safari does not write WebP
- **SVG** has shapes and text that a design tool can take apart. It cannot show everything CSS paints, and the button says what is
  missing once the file is saved
- **Copy** puts a PNG on the clipboard

`actions` chooses which of them are there. With one, the button does it at once; with more, it opens a menu. `margin` keeps the shadow
of the element in the picture, and `background` puts a color behind it: without one, the picture is see-through where the element paints
nothing.

The button is never in the picture, also when it is inside of the element. Put `data-najimu-no-picture` on anything else that must stay
out. Its place stays empty.

<!-- props: PictureButton -->

## Without a framework

`@najimu/devtools/picture` makes the same pictures without the button or a framework:

```ts nocheck
import { pictureOf, savePicture } from '@najimu/devtools/picture';

const chart = document.querySelector('#chart');

// Saves chart.png
await savePicture(chart, 'chart', { margin: 16, background: '#fff' });

// The file, to send it or show it
const { blob, skipped } = await pictureOf(chart, { format: 'svg' });
```

`skipped` names what the element has and the SVG does not show, in English.

### An area of the page

With `area`, the picture shows a part of the page in place of the element's own. It is in pixels of the page from its left top corner, however far
the page is scrolled. Give `document.documentElement` as the element to have everything in it, open dialogs too:

```ts nocheck
const page = document.documentElement;

// All of a long page, with more pixels than usual
await savePicture(page, 'page', {
  area: { x: 0, y: 0, width: page.scrollWidth, height: page.scrollHeight },
  maxPixels: 8192 ** 2,
});

// What is in the window now
const area = { x: scrollX, y: scrollY, width: innerWidth, height: innerHeight };
const { blob } = await pictureOf(page, { area });
```

What is fixed to the window, or sticks to its edge, is in the picture where it is on the page at that moment. With another element, only what
is in that element is shown.

## What to know

- Pictures of another origin are in it only when their server lets the page read them (CORS). The others are left out
- An SVG names its fonts and does not hold them. Text looks the same only where the font is installed
- What is inside an `<iframe>` is not in the picture
- A very large picture gets fewer pixels, as an iPhone draws none with more than 4096 × 4096 altogether. `maxPixels` raises that for the
  browsers of computers, which draw more. Where it is too much for the browser, making the picture fails. An SVG has no such limit
- A WebP is at most 16383 pixels long on each side, so save a long page as a PNG, which stays sharper
- A dialog that is written inside a box that is scrolled is cut to that box in a PNG and a WebP
