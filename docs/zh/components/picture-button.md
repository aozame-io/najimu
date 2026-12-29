# 将页面的一部分保存为图片

除 `@najimu/ui` 外，本页的代码还需要 `@najimu/devtools`。请看[软件包](../install.md#packages)。

`PictureButton` 把页面中的一个元素保存为图片，或复制到剪贴板：报告中的图表、要分享的卡片都可以。图片在浏览器中生成，不会发送到任何地方。

## 按钮 {#the-button}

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

- **PNG** 和 **WebP** 与页面看起来一样。宽和高的像素数都是页面的两倍，可以用 `scale` 更改。Safari 不能写出 WebP
- **SVG** 由图形和文字组成，可以在设计工具中拆开编辑。它无法表现 CSS 的所有效果，保存后按钮会说明缺少了什么
- **复制**会把 PNG 放入剪贴板

用 `actions` 选择提供哪些操作。只有一个时，按下按钮就直接执行；有多个时会打开菜单。`margin` 在四周留出空间，让元素的阴影也进入图片。`background` 是背后的颜色：不指定时，元素没有绘制的地方是透明的。

即使按钮在元素里面，它也不会出现在图片中。其他需要排除的内容，请加上 `data-najimu-no-picture`，它的位置会留空。

<!-- props: PictureButton -->

## 不使用框架 {#without-a-framework}

`@najimu/devtools/picture` 不需要按钮和框架，也能生成同样的图片：

```ts nocheck
import { pictureOf, savePicture } from '@najimu/devtools/picture';

const chart = document.querySelector('#chart');

// Saves chart.png
await savePicture(chart, 'chart', { margin: 16, background: '#fff' });

// The file, to send it or show it
const { blob, skipped } = await pictureOf(chart, { format: 'svg' });
```

`skipped` 用英文列出元素中有、但 SVG 没有表现出来的内容。

### 选择页面的区域 {#an-area-of-the-page}

传入 `area` 后，图片显示页面中的这个区域，而不是元素本身的大小。数值是从页面左上角算起的像素，与滚动到哪里无关。元素传入 `document.documentElement`，就包含所有内容，也包括打开的对话框：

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

固定在窗口上的元素，以及贴在边缘的元素，会出现在当时页面上的位置。传入其他元素时，只显示该元素里面的内容。

## 须知 {#what-to-know}

- 其他来源的图片，只有在其服务器允许页面读取（CORS）时才会包含在内，否则会缺少
- SVG 只写入字体的名称，不包含字体本身。只有安装了该字体的环境中，文字看起来才一样
- `<iframe>` 里面的内容不会进入图片
- 非常大的图片会减少像素数，因为 iPhone 无法绘制总数超过 4096 × 4096 像素的图片。电脑的浏览器能绘制更多，可以用 `maxPixels` 提高上限。超出浏览器的能力时，生成图片会失败。SVG 没有这个上限
- WebP 的宽和高各不能超过 16383 像素。很长的页面请保存为 PNG，这样更清晰
- 写在滚动容器里面的对话框，在容器滚动后，PNG 和 WebP 中会按容器的形状裁切

<!-- translated from: ddab966c3e26 -->
