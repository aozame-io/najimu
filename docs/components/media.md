# Pictures and video

Beside `@najimu/ui`, the code on this page needs `@najimu/media`; see [Packages](../install.md#packages).

## A picture

`Image` is an `<img>` that keeps its room while it loads, says so when it cannot be loaded, and can be shown large.

```tsx file=src/Cover.tsx live=260
import { Image } from '@najimu/media/react';

// Your own file goes here: '/hills.jpg'
const HILLS = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#bcd7f5"/>' +
    '<circle cx="500" cy="96" r="44" fill="#fff3c4"/><path d="M0 250 Q150 120 320 230 T640 190 V360 H0Z" fill="#3f8f6b"/></svg>',
)}`;

export default function Cover() {
  return (
    <div style={{ maxWidth: 320 }}>
      <Image
        src={HILLS}
        alt="Green hills under a pale sun"
        ratio={16 / 9}
        caption="The hills behind the roastery."
        zoom
      />
    </div>
  );
}
```

- `alt` has to be written: TypeScript refuses an `Image` without it. Say what the picture shows in a few words. Write `alt=""` only
  where the picture adds nothing to the text beside it, such as a drawing next to a heading that says the same
- Give a `ratio`, or the `width` and `height` of the file. The room is then kept, and the page does not jump when the picture arrives.
  With a `ratio` the picture fills the box and its edges are cut (`fit="contain"` shows all of it); with `width` and `height` it keeps
  its own shape
- A picture loads when it comes near the window. Give the main picture at the top of a page `eager`, so that it does not wait
- A `caption` is a line below the picture. It does not replace the `alt`

## Showing it large

With `zoom` the picture is a button, and a press shows it as large as the window allows. Escape, the button in the corner, or a press
beside the picture closes it, and the focus goes back to the picture. `zoomSrc` names a larger file, which loads only when it is asked
for.

The browser opens and closes it, as it does a [`Dialog`](./overlays.md), so it also works on a page a server wrote.

## Other formats

Newer formats such as AVIF and WebP are smaller, and not every browser shows every format. `sources` lists the same picture in other
formats, the best first. The browser takes the first it can show, without loading the others, and `src` is what is left: keep a
JPEG or a PNG there.

```tsx file=src/Hero.tsx
import { Image } from '@najimu/media/react';

export default function Hero() {
  return (
    <Image
      src="/hills.jpg"
      sources={[
        { src: '/hills.avif', type: 'image/avif' },
        { src: '/hills.webp', type: 'image/webp' },
      ]}
      alt="Green hills under a pale sun"
      ratio={16 / 9}
      eager
    />
  );
}
```

## When it does not load

The box turns gray while the file is on its way. When it cannot be loaded, an icon and the `alt` stand in its place. `fallback` puts
something else there:

```tsx file=src/Portrait.tsx
import { Image } from '@najimu/media/react';
import { Button } from '@najimu/ui/react';

export default function Portrait({ src, onRetry }: { src: string; onRetry: () => void }) {
  return (
    <Image
      src={src}
      alt="Aiko at the counter"
      width={400}
      height={500}
      fallback={<Button onClick={onRetry}>Try again</Button>}
    />
  );
}
```

With `onRetry`, a button under the `alt` tries the same file again. Another `src` gets its own try. `onLoad` and `onError` tell the app.

<!-- props: Image ImageSource -->

## Many pictures (Gallery) {#many-pictures}

`Gallery` puts pictures in a grid, as many columns as fit. A press shows one large, and from there the others follow: with the
buttons, the left and right arrow keys, or a finger. Escape, the button in the corner, or a press beside the picture closes it.

```tsx file=src/Trip.tsx live=320
import { Gallery } from '@najimu/media/react';

// Your own files go here: '/trip/hills.jpg'
const drawing = (color: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="${color}"/>` +
      '<circle cx="500" cy="96" r="44" fill="#fff3c4"/><path d="M0 250 Q150 120 320 230 T640 190 V360 H0Z" fill="#3f8f6b"/></svg>',
  )}`;

const PICTURES = [
  { src: drawing('#bcd7f5'), alt: 'Green hills in the morning', caption: 'The first morning.' },
  { src: drawing('#f6c9a0'), alt: 'Green hills at dusk' },
  { src: drawing('#1f2a44'), alt: 'Green hills at night' },
];

export default function Trip() {
  return (
    <div style={{ maxWidth: 420 }}>
      <Gallery label="Photos of the trip" pictures={PICTURES} ratio={4 / 3} />
    </div>
  );
}
```

- Every picture needs its own `alt`. `caption` adds a line below the large picture
- `thumb` names a smaller file for the grid. The large files then load only when they are asked for
- `column` sets the least width of a picture in the grid, and `ratio` its shape

<!-- props: Gallery GalleryPicture -->

## Slides (Carousel) {#slides}

`Carousel` shows slides side by side that are scrolled through. A finger or the wheel moves it, and so do the buttons, the dots, and
the arrow keys while the row has the focus. Nothing in it needs a swipe.

```tsx file=src/Offers.tsx live=260
import { Carousel } from '@najimu/media/react';
import { Card, Heading, Muted, Stack } from '@najimu/ui/react';

const OFFERS = [
  { name: 'House blend', price: '$12' },
  { name: 'Dark roast', price: '$14' },
  { name: 'Decaf', price: '$13' },
  { name: 'Reserve', price: '$18' },
];

export default function Offers() {
  return (
    <div style={{ maxWidth: 420 }}>
      <Carousel
        label="Offers"
        perView={2}
        slides={OFFERS.map(({ name, price }) => (
          <Card key={name}>
            <Stack gap="s">
              <Heading level={3}>{name}</Heading>
              <Muted>{price}</Muted>
            </Stack>
          </Card>
        ))}
      />
    </div>
  );
}
```

- Use it for a few things of the same kind, where seeing one at a time is enough. What everyone has to see does not belong on the
  second slide: many people never get there
- `perView` shows several side by side. Give fewer in a narrow place
- With `autoplay` it goes on by itself after that many seconds. A button, the first in it, stops it; it waits while the pointer or the
  focus is in it; and it does not start for people who asked their device for less motion. Leave it out unless the slides are
  decoration

<!-- props: Carousel -->

## A video

`Video` is a player with its own buttons, the same in every browser. `title` says what the video is, for screen readers, and is
required.

```tsx file=src/Lesson.tsx live=360
import { Video } from '@najimu/media/react';

export default function Lesson() {
  return (
    <div style={{ maxWidth: 560 }}>
      <Video
        title="A square on its way"
        sources={[
          { src: '/video/square.webm', type: 'video/webm' },
          { src: '/video/square.mp4', type: 'video/mp4' },
        ]}
        tracks={[{ src: '/video/square.en.vtt', lang: 'en', label: 'English' }]}
      />
    </div>
  );
}
```

- The buttons lie over the foot of the picture: play, back and forward 10 seconds, the time line, the volume, the speed, full screen.
  While it plays they go out of sight after three seconds. The mouse, a tap or the keyboard brings them back, and captions move above them
- They stay while it is paused, while it loads, while a menu is open, and with sound alone
- A click plays and pauses. A tap with a finger does not: it shows or hides the buttons, with a large one in the middle to play and pause
- While there is nothing to show yet, or it stops for want of data, the middle says that it loads. The time line shows in gray how far
  the file is loaded. A browser does not tell how much is missing before it starts, so no percentage is shown
- With `tracks` there is a captions menu. The files are WebVTT
- The button for the browser's own small window (Picture in Picture) is there only where the browser has one. That window stays
  over other tabs and apps. To keep a video in a corner of your own pages, use the small window below
- `onTheaterChange` adds a theater button. The player has only the button: the page makes it wide, and passes `theater` back. `StageLayout`, below,
  does that
- A double click, or a double tap, on the left or the right third goes back or forward. In the middle it opens full screen. The same
  is on buttons and keys, so nothing needs the double tap
- `autoPlay` works only with `muted`: browsers do not start a video with sound by themselves

The keys work while the focus is in the player, and not while it is in the volume or the time line, which have their own.

| Key         | What it does                          |
| ----------- | ------------------------------------- |
| Space, K    | Play or pause                         |
| J, L        | Back or forward by `skipSeconds` (10) |
| Left, Right | Back or forward 5 seconds             |
| Up, Down    | Louder or quieter                     |
| M           | Sound off or on                       |
| F           | Full screen                           |
| C           | Captions                              |
| T           | Theater view, with `onTheaterChange`  |
| I           | The browser's small window            |
| 0 to 9      | To that tenth of the video            |
| `<`, `>`    | Slower or faster                      |

<!-- props: Video VideoSource VideoTrack -->

### Video formats

A browser plays only the formats it knows, and no player changes that. `sources` lists the same video in several formats, the best
first. The browser plays the first it can. As of December 2026:

| Format                 | Where it plays                                                           |
| ---------------------- | ------------------------------------------------------------------------ |
| MP4 with H.264 and AAC | Every browser. Keep it as the last of `sources`                          |
| WebM with VP9 and Opus | Chrome, Edge, Firefox, Safari 16 (17.4 on an iPhone)                     |
| AV1, in MP4 or WebM    | Chrome, Edge, Firefox. Safari only on devices that decode it in hardware |
| HEVC (H.265)           | Safari. Elsewhere only where the device decodes it (Firefox from 137)    |
| Ogg with Theora        | Chrome and Firefox removed it in 2024. Do not use it                     |
| HLS (`.m3u8`)          | Safari, and Chrome from 142. Elsewhere with a library, through `attach`  |
| DASH (`.mpd`)          | No browser by itself. With a library, through `attach`                   |
| AVI, WMV, FLV, MPEG    | No browser                                                               |

When none of the files can be played, the player says which formats they are and links the first file for download. `fallback`
replaces that message, and `onError` tells the app why: `'unsupported'`, `'decode'`, `'network'` or `'aborted'`. `error` changes only
the sentence and keeps the buttons. Give it as well for what the player cannot know, such as a library that gave up, and take it away
in `onRetry`.

### Photos of an iPhone

An iPhone saves its photos as HEIC, and only Safari opens them. Add `@najimu/heic` and write one line on the `UiProvider`. Then every
component that shows a picture shows HEIC, also when the photo comes from a person who has just chosen it:

```sh
bun add @najimu/heic@alpha
```

Until 0.2.1 is out, `@alpha` is needed: without it an empty package is installed. Take all other `@najimu` packages of the app with
`@alpha` too.

```tsx nocheck
import { decodeHeic } from '@najimu/heic';
import { Image } from '@najimu/media/react';
import { UiProvider } from '@najimu/ui/react';

export default function App() {
  return (
    <UiProvider decodeImage={decodeHeic}>
      <Image src="/IMG_0123.heic" alt="The harbor in the evening" width={4032} height={3024} />
    </UiProvider>
  );
}
```

- It works in `Image`, `Gallery`, `Cover`, `Avatar`, `AvatarUpload`, `useImageCrop`, the files, the attachments of a chat and the cards.
  It does not work for a picture in `Markdown`, in `LinkCard` or inside a Word file: turn those into JPEG on the server
- It is asked only for a picture that failed, so Safari never loads it. Elsewhere about 500 KB load with the first HEIC, once.
  A photo of 12 megapixels took half a second in Chrome on a computer, and a phone takes longer. For a page with many photos, make small
  JPEG or WebP files on the server
- The file is read in the browser and goes nowhere. The picture is upright, and no side is longer than 4,096 pixels
- A photo from another site needs the CORS headers of that site. With a Content Security Policy, allow
  `script-src 'wasm-unsafe-eval'`, `img-src blob:`, and in `connect-src` the places of the photos and `blob:`
- `@najimu/heic` is MIT, and so is the library in it ([heifer](https://www.npmjs.com/package/heifer-js), MIT or Apache-2.0). But there are patents on
  HEVC, the format inside a HEIC, and no such license covers them. For a product you sell, ask someone who knows

`decodeHeic(address)` also works alone, in any script, and gives a `Blob`.

### Formats the browser does not know

Najimu has a decoder only for HEIC, in [a package of its own](#photos-of-an-iphone). For other formats it has two places where an app
puts its own, and both are asked only after the browser failed. So a browser that knows the format never loads the library.

`decode` on `Image` gets the address of the file and gives back one the browser can show: an address, or a `Blob` with a PNG, a
JPEG or a WebP. The box keeps its loading look meanwhile. When the decoder throws, the picture has failed as any other. This one
reads TIFF with [utif2](https://github.com/photopea/UTIF.js) (MIT). The same function on the `UiProvider`, as
`decodeImage`, is for all components, and `decode` on one of them goes before it:

```tsx nocheck
import { Image, type ImageDecode } from '@najimu/media/react';

const tiff: ImageDecode = async (src) => {
  const UTIF = await import('utif2');
  const bytes = await (await fetch(src)).arrayBuffer();
  const [page] = UTIF.decode(bytes);
  if (page === undefined) throw new Error('no picture in the file');
  UTIF.decodeImage(bytes, page);
  const canvas = new OffscreenCanvas(page.width, page.height);
  const pixels = new ImageData(new Uint8ClampedArray(UTIF.toRGBA8(page)), page.width, page.height);
  canvas.getContext('2d')?.putImageData(pixels, 0, 0);
  return canvas.convertToBlob({ type: 'image/png' });
};

export default function Scan() {
  return <Image src="/scan.tiff" alt="The signed form" width={800} height={1100} decode={tiff} />;
}
```

`attach` on `Video` is for streams. When the browser can play none of the `sources`, it gets the video element and each file in
turn. For a file it knows it starts its library and gives back what stops it; for another it gives back nothing. This one plays HLS
with [hls.js](https://github.com/video-dev/hls.js) (Apache-2.0); DASH works the same way with its own library. Safari and
new Chrome play HLS themselves, so there it is never asked:

```tsx nocheck
import { Video, type VideoAttach } from '@najimu/media/react';

const hls: VideoAttach = (video, source) => {
  if (!source.src.endsWith('.m3u8')) return undefined;
  let player: { destroy: () => void } | undefined;
  let stopped = false;
  void import('hls.js').then(({ default: Hls }) => {
    if (stopped || !Hls.isSupported()) return;
    const made = new Hls();
    made.loadSource(source.src);
    made.attachMedia(video);
    player = made;
  });
  return () => {
    stopped = true;
    player?.destroy();
  };
};

export default function Live() {
  return (
    <Video
      title="Harbor, live"
      sources={[{ src: '/harbor.m3u8', type: 'application/vnd.apple.mpegurl' }]}
      attach={hls}
    />
  );
}
```

Both were tried in Chromium with real TIFF and HLS files. What a decoder reads is up to the
library: utif2 drew an RGB TIFF well and a YCbCr one as noise, so try it with your own files. A file as AVI or WMV is another matter: turning it into something
browsers play takes many megabytes of code in the browser and far longer than the video lasts. That is work for the server, before
the page.

The same holds for pictures. As of December 2026:

| Format                        | Where it shows                                                        |
| ----------------------------- | --------------------------------------------------------------------- |
| JPEG, PNG, GIF, SVG, BMP, ICO | Every browser                                                         |
| WebP                          | Every browser (Safari from 14)                                        |
| AVIF                          | Every browser (Chrome 85, Firefox 113, Safari 16.4)                   |
| JPEG XL                       | Safari 17, Chrome 155 and Firefox 158. Not Edge                       |
| HEIC                          | Safari 17 only. Elsewhere [with `@najimu/heic`](#photos-of-an-iphone) |
| TIFF                          | Safari only. Elsewhere with a decoder, through `decode`               |

## A video with a chat beside it (StageLayout) {#a-video-with-a-chat-beside-it}

`StageLayout` puts something large beside something narrow, as on the page of a live video. `stage` is the large part, `aside` the one
beside it, and the children go below. This one uses `@najimu/chat` too.

```tsx file=src/LiveVideo.tsx live=640
import { Chat, ChatInput, ChatMessage, ChatMessages } from '@najimu/chat/react';
import { StageLayout, Video } from '@najimu/media/react';
import { Heading } from '@najimu/ui/react';
import { useState } from 'react';

const FIRST = [
  { id: '1', name: 'Ada', text: 'Here it comes!' },
  { id: '2', name: 'Ben', text: 'What a square.' },
];

export default function LiveVideo() {
  const [wide, setWide] = useState(false);
  const [messages, setMessages] = useState(FIRST);
  return (
    <StageLayout
      wide={wide}
      stage={
        <Video
          title="A square, live"
          src="/video/square.mp4"
          theater={wide}
          onTheaterChange={setWide}
        />
      }
      asideLabel="Chat"
      aside={
        <Chat>
          <ChatMessages label="Messages" compact>
            {messages.map(({ id, name, text }) => (
              <ChatMessage key={id} name={name}>
                {text}
              </ChatMessage>
            ))}
          </ChatMessages>
          <ChatInput
            label="Message"
            onSend={(text) =>
              setMessages([...messages, { id: crypto.randomUUID(), name: 'You', text }])
            }
          />
        </Chat>
      }
    >
      <Heading level={2}>A square, live</Heading>
    </StageLayout>
  );
}
```

- `stage` can be anything: a `Video`, a call, slides, or the slot of the small window below. What has no height of its own needs one
- `aside` has a heading with `asideLabel` and a button that closes it. Closed, a button below the stage opens it again, and what was
  typed in it is still there. `asideOpen` with `onAsideOpenChange` leaves that to the app
- `wide` is the theater view: the stage takes the whole width, up to the height of the window. In a very wide place (90rem) the
  aside stays beside it, else it goes below, beside the children. Give the `StageLayout` the whole width of the page, or there is
  nothing to grow into
- In a narrow place (under 52rem) all is one below the other
- It sends and gets nothing. The messages come from your server, and `onSend` gives you what was written. For a busy chat, keep only
  the last few hundred messages

<!-- props: StageLayout -->

## A small window that keeps playing (MiniWindowHost) {#a-small-window-that-keeps-playing}

`MiniWindowHost` keeps a video, a player or a call going in a corner while the person scrolls on or opens another page. It goes once
around the pages, inside `UiProvider`. `useMiniWindow().show()` gives it what plays, and `MiniWindowSlot` marks the place of that
content on a page.

```tsx file=src/Watch.tsx live=320
import { MiniWindowHost, MiniWindowSlot, useMiniWindow } from '@najimu/media/react';
import { Button } from '@najimu/ui/react';

function Talk() {
  const mini = useMiniWindow();
  const play = () =>
    mini.show({
      name: 'talk',
      title: 'Harbor talk',
      ratio: '16 / 9',
      content: <p style={{ margin: 'auto' }}>Playing</p>,
    });
  return (
    <MiniWindowSlot name="talk">
      <Button onClick={play}>Play</Button>
    </MiniWindowSlot>
  );
}

export default function App() {
  return (
    <MiniWindowHost>
      <Talk />
      <div style={{ height: 600 }} />
    </MiniWindowHost>
  );
}
```

- While half of the slot is on the screen the content sits there. Scrolled away, or on a page without the slot, it is in the corner
- In the corner it has a bar with its `title` and buttons: back to its place, to another corner, larger or smaller, close. The bar
  can be dragged too, and so can the inner edge, which makes the window wider. The arrow keys move that edge as well: nothing needs
  dragging
- A `Video` in it has one more button, which sends it to the corner while its place is still on the screen. For anything else, call
  `useMiniWindow().dock()`
- `corner` is where it starts. With a chat at the end of the page, `bottom-start` does not cover the field
- Give it a `title` other than that of the `Video` in it: screen readers list both
- The content is drawn once, by the host, and is never moved in the document. So a video does not start again, and what was typed
  into it stays
- `show()` with another `name` puts that content in its place. With the same `name` it only brings the content up to date
- "Back to its place" scrolls to the slot. When the slot's page is not open it calls `onReturn`: go to that page there. Without
  either, the button is not shown
- Close takes the content away and calls `onClose`. The slot then shows its own children again: a button that starts it
- It sits after the pages in the document. The slot holds a button, seen only with the keyboard focus, that moves the focus to the
  content

The browser keeps the content over its slot by itself (CSS anchor positioning: Chrome 125, Firefox 147, Safari 26), also inside a part
of the page that scrolls.

<!-- props: MiniWindowHost -->

<!-- props: MiniWindowSlot -->

<!-- props: MiniWindowState MiniWindowContent -->

## Other shapes

- A face or a logo with a name: [`Avatar`](./data.md)
- A picture that people cut or turn, or their own profile picture: [Cropping and profile pictures](./cropping.md)
- A video, a map or a frame that should keep its shape: [`AspectRatio`](./layout.md#a-box-that-keeps-its-shape)
