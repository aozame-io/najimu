# 图片和视频

除 `@najimu/ui` 外，本页的代码还需要 `@najimu/media`。请看[软件包](../install.md#packages)。

## 图片 {#a-picture}

`Image` 是一个 `<img>`：加载时保留自己的空间，无法加载时会说明，还可以放大显示。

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

- `alt` 必须写：没有它，TypeScript 会拒绝这个 `Image`。用几个词说明图片里有什么。只有当图片对旁边的文字没有任何补充时才写 `alt=""`，
  例如标题旁边表达同样意思的插图
- 传入 `ratio`，或文件的 `width` 和 `height`。这样空间会被保留，图片到达时页面不会跳动。
  有 `ratio` 时图片填满方框，边缘被裁掉（`fit="contain"` 显示整张图片）；有 `width` 和 `height` 时图片保持
  自己的形状
- 图片在接近窗口时才加载。给页面顶部的主要图片加上 `eager`，让它不必等待
- `caption` 是图片下方的一行文字。它不能代替 `alt`

## 放大显示 {#showing-it-large}

加上 `zoom` 后，图片成为一个按钮，点击后放大到窗口允许的大小。按 Escape、点击角落的按钮或图片旁边即可关闭，
焦点回到图片上。`zoomSrc` 指定一个更大的文件，只在需要时
加载。

和 [`Dialog`](./overlays.md) 一样，打开和关闭由浏览器完成，所以在服务器输出的页面上也能用。

## 其他格式 {#other-formats}

AVIF、WebP 等较新的格式文件更小，但并不是每个浏览器都能显示每种格式。`sources` 列出同一张图片的其他
格式，最好的排在前面。浏览器使用它能显示的第一个，不加载其他的；都不能显示时使用 `src`，所以请在那里放
JPEG 或 PNG。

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

## 无法加载时 {#when-it-does-not-load}

文件到达之前，方框是灰色的。无法加载时，图标和 `alt` 显示在它的位置。`fallback` 可以在那里放
别的内容：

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

传入 `onRetry` 后，`alt` 下方会出现一个重新加载同一个文件的按钮。换一个 `src` 也会重新尝试。`onLoad` 和 `onError` 会通知应用。

<!-- props: Image ImageSource -->

## 多张图片（Gallery） {#many-pictures}

`Gallery` 把图片排成网格，能放下几列就排几列。点击后放大显示一张，之后可以用
按钮、左右方向键或手指切换到其他图片。按 Escape、点击角落的按钮或图片旁边即可关闭。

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

- 每张图片都要有自己的 `alt`。`caption` 会在大图下方加一行文字
- `thumb` 指定网格中使用的较小文件。这样大文件只在需要时才加载
- `column` 设定网格中图片的最小宽度，`ratio` 设定形状

<!-- props: Gallery GalleryPicture -->

## 幻灯片（Carousel） {#slides}

`Carousel` 并排显示幻灯片，滚动着一张张看。用手指或滚轮可以移动，按钮和圆点也可以；
这一行获得焦点时，方向键也可以。没有任何操作必须靠滑动才能完成。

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

- 用于少量同类的内容，一次看一个就够的时候。每个人都必须看到的内容不要放在
  第二张：很多人不会看到那里
- `perView` 让几张并排显示。在窄的地方请给更少
- 加上 `autoplay` 后，每隔这么多秒自动前进一张。其中的第一个按钮可以停止它；指针或
  焦点在其中时它会等待；对在设备上要求减少动效的人，它不会自动开始。除非幻灯片只是
  装饰，否则不要加

<!-- props: Carousel -->

## 视频 {#a-video}

`Video` 是带有自己按钮的播放器，在每个浏览器中都一样。`title` 向屏幕阅读器说明这是什么视频，是必填的。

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

- 按钮叠放在画面底部：播放、后退和前进 10 秒、时间线、音量、速度、全屏。播放时三秒后隐藏，移动鼠标、点按或使用键盘时重新出现。
  字幕会移到按钮上方
- 暂停时、加载时、菜单打开时以及只有声音时，按钮不会隐藏
- 用鼠标点击会播放或暂停。用手指点按则不会，只会显示或隐藏按钮；播放和暂停用画面中间的大按钮
- 还没有画面可显示，或因数据不足而停下时，中间会提示正在加载。时间线用灰色显示已加载到哪里。浏览器不会告知开始播放前还差多少，
  所以不显示百分比
- 给出 `tracks` 后会有字幕菜单。文件是 WebVTT
- 浏览器自己的小窗口（画中画）的按钮只在浏览器支持时出现。那个窗口会留在其他标签页和应用之上。要把视频留在自己页面的角落，
  请用下面的小窗口
- `onTheaterChange` 会加上影院模式按钮。播放器只有按钮：由页面把它变宽，并把 `theater` 传回来。下文的 `StageLayout` 会替你完成变宽
- 在左边或右边三分之一处双击或双点，会后退或前进。在中间则进入全屏。按钮和按键也能做同样的事，所以不必双点
- `autoPlay` 只在有 `muted` 时起作用：浏览器不会自动播放有声音的视频

焦点在播放器内时按键可用。焦点在音量或时间线上时不可用，它们有自己的按键。

| 按键     | 作用                                  |
| -------- | ------------------------------------- |
| 空格、K  | 播放或暂停                            |
| J、L     | 后退或前进 `skipSeconds`（10 秒）     |
| 左、右   | 后退或前进 5 秒                       |
| 上、下   | 调大或调小音量                        |
| M        | 静音或取消静音                        |
| F        | 全屏                                  |
| C        | 字幕                                  |
| T        | 影院模式（给出 `onTheaterChange` 时） |
| I        | 浏览器的小窗口                        |
| 0 到 9   | 跳到视频的十分之几处                  |
| `<`、`>` | 减慢或加快                            |

<!-- props: Video VideoSource VideoTrack -->

### 视频格式 {#video-formats}

浏览器只播放它认识的格式，任何播放器都改变不了这一点。`sources` 按从好到差的顺序列出同一视频的几种格式。浏览器播放它能播放的
第一个。截至 2026 年 12 月：

| 格式                | 能播放的地方                                                 |
| ------------------- | ------------------------------------------------------------ |
| MP4（H.264 和 AAC） | 所有浏览器。把它放在 `sources` 的最后                        |
| WebM（VP9 和 Opus） | Chrome、Edge、Firefox、Safari 16（iPhone 从 17.4 起）        |
| AV1（MP4 或 WebM）  | Chrome、Edge、Firefox。Safari 只在能用硬件解码的设备上       |
| HEVC（H.265）       | Safari。其他浏览器只在设备能解码时（Firefox 从 137 起）      |
| Ogg（Theora）       | Chrome 和 Firefox 已在 2024 年移除。不要使用                 |
| HLS（`.m3u8`）      | Safari，以及从 142 起的 Chrome。其他情况通过 `attach` 使用库 |
| DASH（`.mpd`）      | 没有浏览器能自己播放。通过 `attach` 使用库                   |
| AVI、WMV、FLV、MPEG | 没有浏览器能播放                                             |

所有文件都无法播放时，播放器会说明它们是什么格式，并给出第一个文件的下载链接。`fallback` 会代替这条提示，`onError` 会把原因告诉应用：
`'unsupported'`、`'decode'`、`'network'` 或 `'aborted'`。`error` 只替换提示文字，按钮保持不变。播放器无法得知的失败（例如所用的库出错）
也用它来说明，并在 `onRetry` 中去掉。

### iPhone 的照片 {#photos-of-an-iphone}

iPhone 用 HEIC 保存照片，而只有 Safari 能打开它。安装 `@najimu/heic`，再在 `UiProvider` 上写一行，所有显示图片的组件就都能显示 HEIC，
用户刚刚选择的照片也一样：

```sh
bun add @najimu/heic@alpha
```

在 0.2.1 发布之前需要加上 `@alpha`：不加会安装一个空的软件包。应用中其他 `@najimu` 软件包也请使用 `@alpha`。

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

- 适用于 `Image`、`Gallery`、`Cover`、`Avatar`、`AvatarUpload`、`useImageCrop`、文件组件、聊天附件和卡片。
  不适用于 `Markdown` 和 `LinkCard` 中的图片，以及 Word 文件里的图片：请在服务器上把它们转成 JPEG
- 只有显示失败的图片才会调用它，所以 Safari 不会加载它。其他浏览器在遇到第一个 HEIC 时加载约 500 KB，只加载一次。
  1200 万像素的照片在电脑的 Chrome 中用了约半秒，手机需要更久。如果页面上有很多照片，请在服务器上生成小的 JPEG 或 WebP
- 文件在浏览器中读取，不会发送到任何地方。照片方向会转正，长边不超过 4,096 像素
- 其他网站的照片需要该网站的 CORS 标头。使用 Content Security Policy 时，请允许 `script-src 'wasm-unsafe-eval'` 和 `img-src blob:`，
  并在 `connect-src` 中写上照片的地址和 `blob:`
- `@najimu/heic` 使用 MIT 许可，其中的库（[heifer](https://www.npmjs.com/package/heifer-js)）可按 MIT 或 Apache-2.0 使用。
  但是 HEIC 内部的格式 HEVC 有专利，这些许可并不包含专利授权。用于销售的产品时，请咨询了解的人

`decodeHeic(地址)` 也可以在任何脚本中单独使用，返回一个 `Blob`。

### 浏览器不认识的格式 {#formats-the-browser-does-not-know}

Najimu 只有 HEIC 的解码器，放在[单独的软件包](#photos-of-an-iphone)中。对于其他格式，它有两处可以让应用放入自己的解码器，而且都只在浏览器失败之后
才会调用。所以认识该格式的浏览器不会加载这个库。

`Image` 的 `decode` 拿到文件的地址，返回浏览器能显示的东西：一个地址，或者 PNG、JPEG、WebP 的 `Blob`。在此期间，盒子保持加载中的
样子。解码器抛出错误时，图片和其他失败一样处理。下面的例子用 [utif2](https://github.com/photopea/UTIF.js)（MIT）读取 TIFF。把同一个函数
作为 `decodeImage` 传给 `UiProvider`，就用于所有组件；组件自己的 `decode` 优先：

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

`Video` 的 `attach` 用于流。浏览器无法播放 `sources` 中的任何一个时，它会依次拿到 video 元素和每个文件。遇到它认识的文件，就启动
自己的库，并返回用来停止的函数；其他文件则什么都不返回。下面的例子用 [hls.js](https://github.com/video-dev/hls.js)（Apache-2.0）
播放 HLS；DASH 用它自己的库也一样。Safari 和新版 Chrome 自己能播放 HLS，所以不会调用它：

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

两者都在 Chromium 中用真实的 TIFF 和 HLS 文件试过。解码器能读什么取决于库：utif2 能正确画出 RGB 的 TIFF，而 YCbCr 的 TIFF 则变成了
噪点，所以请用自己的文件试一试。AVI 或 WMV 这样的文件是另一回事：在浏览器中把它变成能播放的格式，需要
好几兆字节的代码，花的时间也远比视频本身长。这是页面之前服务器的工作。

图片也是如此。截至 2026 年 12 月：

| 格式                          | 能显示的地方                                                        |
| ----------------------------- | ------------------------------------------------------------------- |
| JPEG、PNG、GIF、SVG、BMP、ICO | 所有浏览器                                                          |
| WebP                          | 所有浏览器（Safari 从 14 起）                                       |
| AVIF                          | 所有浏览器（Chrome 85、Firefox 113、Safari 16.4 起）                |
| JPEG XL                       | Safari 17、Chrome 155、Firefox 158。Edge 不支持                     |
| HEIC                          | 只有 Safari 17。其他情况使用 [`@najimu/heic`](#photos-of-an-iphone) |
| TIFF                          | 只有 Safari。其他情况通过 `decode` 使用解码器                       |

## 视频和旁边的聊天（StageLayout） {#a-video-with-a-chat-beside-it}

`StageLayout` 把一个大的内容和一个窄的内容并排放置，就像直播视频的页面。`stage` 是大的部分，`aside` 在它旁边，子元素在下方。这个例子
还用到 `@najimu/chat`。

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

- `stage` 可以是任何内容：`Video`、通话、幻灯片，或下文小窗口的位置。自身没有高度的内容需要给它一个高度
- `aside` 带有 `asideLabel` 的标题和关闭按钮。关闭后，`stage` 下方会出现重新打开它的按钮，已经输入的内容仍然保留。要由应用控制开关，请传入
  `asideOpen` 和 `onAsideOpenChange`
- `wide` 是影院模式：`stage` 在不超过窗口高度的范围内占满整个宽度。在很宽的地方（90rem 以上）`aside` 留在旁边，否则移到下方，与子元素并排。
  请把页面的整个宽度交给 `StageLayout`，否则没有可以扩展的空间
- 在窄的地方（不到 52rem），所有内容上下排列
- 它不收发任何数据。消息来自你的服务器，写下的内容通过 `onSend` 交给你。消息很多时，只保留最后几百条

<!-- props: StageLayout -->

## 持续播放的小窗口（MiniWindowHost） {#a-small-window-that-keeps-playing}

使用者继续向下滚动或打开其他页面时，`MiniWindowHost` 让视频、播放器或通话在角落里继续。它在 `UiProvider` 之内把所有页面包起来，
只用一次。用 `useMiniWindow().show()` 交给它要播放的内容，用 `MiniWindowSlot` 标出该内容在页面中的位置。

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

- 位置有一半在屏幕上时，内容就在那里。滚动离开，或到了没有该位置的页面，它就在角落里
- 在角落里时，它带有一个栏，上面有 `title` 和按钮：放回原处、移到另一个角、变大或变小、关闭。这个栏也可以拖动。
  拖动内侧的边可以改变宽度，用方向键也一样；没有只能靠拖动完成的操作
- 其中的 `Video` 会多一个按钮，即使它的位置还在屏幕上，也能把它送到角落。其他内容请调用 `useMiniWindow().dock()`
- `corner` 是它最初所在的角。页面右侧有聊天时，用 `bottom-start` 就不会挡住输入框
- `title` 要与其中 `Video` 的 `title` 不同：屏幕阅读器会把两者都列出来
- 内容由 `MiniWindowHost` 只绘制一次，也不会在文档中被移动。所以视频不会从头开始，在其中输入的文字也会保留
- 用另一个 `name` 调用 `show()`，就换成那个内容。用同一个 `name`，只是更新内容
- “放回原处”会滚动到该位置。位置所在的页面没有打开时，它调用 `onReturn`：在那里前往该页面。两者都没有时，不显示这个按钮
- 关闭会移除内容并调用 `onClose`。位置上会再次显示它自己的子元素：例如开始播放的按钮
- 内容在文档中位于页面之后。位置里有一个只在获得键盘焦点时才可见的按钮，按下后焦点移到内容上

由浏览器自己让内容保持在它的位置之上（CSS anchor positioning：Chrome 125、Firefox 147、Safari 26），在页面中可滚动的部分里也一样。

<!-- props: MiniWindowHost -->

<!-- props: MiniWindowSlot -->

<!-- props: MiniWindowState MiniWindowContent -->

## 其他形状 {#other-shapes}

- 带名字的头像或标志：[`Avatar`](./data.md)
- 由用户裁剪或旋转的图片、头像：[裁剪和头像](./cropping.md)
- 需要保持形状的视频、地图或框架：[`AspectRatio`](./layout.md#a-box-that-keeps-its-shape)

<!-- translated from: 498d743e21fe -->
