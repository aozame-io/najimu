# 检查页面的工具

除 `@najimu/ui` 外，本页的代码还需要 `@najimu/devtools`。请看[软件包](../install.md#packages)。

`PageTools` 是放在应用预览版里的工具栏。审阅的人可以测量页面、查看所用的样式、拾取颜色，并看到页面在其他人眼中的样子。这些就是 Soroe 目录里的工具，可以用在整个应用上。浏览器里不需要安装任何东西，所以在设计师的手机上也能使用。

## 工具栏 {#the-bar}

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

- **测量**：显示指针所在元素的外边距、边框、内边距和大小。拖动可以测量任意距离；按住 <kbd>Alt</kbd> 移到另一个元素，会显示两者的间距。点击标尺可以在那里放一条参考线
- **查看样式**：显示指针所在元素的字体、颜色及其对比度、间距和 CSS 变量
- **拾取颜色**：以 HEX、RGB 和 OKLCH 给出颜色，可以复制，并列出使用该颜色的 CSS 变量
- **改变显示效果**：以浅色或深色方案、更大的文字、更少的动态效果、更高的对比度、打印样式、更慢的动画显示页面，或模拟不同视觉的人看到的样子

`tools` 选择显示哪些工具，`onPick` 把拾取的颜色告诉应用。工具栏移除后，页面会恢复原样。

这些工具是给制作应用的人用的。请只在他们会看到的地方显示，例如：

```tsx nocheck
const PageTools = lazy(() => import('./PageTools'));

{
  import.meta.env.MODE === 'preview' ? <PageTools /> : null;
}
```

<!-- props: PageTools PickedColor -->

## 不使用框架 {#without-a-framework}

`@najimu/devtools/page` 提供同样的工具，没有工具栏，也不需要框架。调用函数即可开始：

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

- 自己做的开关按钮，需要在按钮或其外层元素上加 `data-najimu-tools`，工具就不会作用于它们
- `variablesWith` 查找值为某种颜色的 CSS 变量，`formatColor` 把颜色写成 HEX、RGB 或 OKLCH
- 工具显示的是英语。其他语言用 `words` 传入，以英语原文为键：`measurePage({ words: { Close: '閉じる' } })`

## 自己组合工具 {#tools-of-your-own}

上面的函数由更小的部件组成。如果工具有自己的按钮，或需要反复开关，可以使用这些部件：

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

- `createInspector`、`createRulers` 和 `createHoverOverlay` 返回的对象用 `enable` 打开，用 `disable` 关闭。`label` 决定元素旁边显示的文字，`elementAt` 查找某一点上的元素，包括 shadow root 里面的
- 使用 `createInspector({ labelDelay: 500 })` 时，元素的边框立即显示，样式说明在 0.5 秒后显示。设为 `'off'` 时只显示边框，适合在自己的面板中显示样式的页面。运行期间用 `setLabelDelay` 更改。`createHoverOverlay` 也有这两项
- `pickPixel` 只打开浏览器的取色器，`pointAtColor` 只读取元素的颜色，`pickColor` 则两者都用。外层页面替 `<iframe>` 里的页面打开取色器时，需要分开使用
- `sameColor` 比较两种颜色是否相同，`contrastWith` 给出一种颜色在另一种颜色上的对比度
- `canvasScale` 返回在缩小显示的框架中，页面的一个像素在屏幕上有多大

`VISION` 包含每种视觉对应的 CSS `filter`，用于只处理页面的一部分。滤镜的内容在 `VISION_FILTER_DEFS` 里，需要在页面中放入一次：

```ts file=src/seeAs.ts
import { VISION, VISION_FILTER_DEFS, type Vision } from '@najimu/devtools/page';

document.body.insertAdjacentHTML('beforeend', VISION_FILTER_DEFS);

export const seeAs = (el: HTMLElement, vision: Vision) => {
  el.style.filter = VISION[vision];
};
```

## 注意事项 {#what-to-know}

- 只有电脑上的 Chrome 和 Edge 能拾取屏幕上任意一点的颜色。在其他浏览器中，得到的是所点元素的颜色，因此无法拾取图片或渐变里的颜色
- 深色方案对跟随设备设置的样式（`prefers-color-scheme`）有效。页面自带切换开关时，仍以那个开关为准
- 放大文字会改变以 `rem`、`em` 或 `%` 书写的大小，与浏览器的设置相同
- 浏览器不允许页面读取其他来源的样式表，因此其中的变量和媒体查询不在范围内
- 不检查 `<iframe>` 里面的内容

<!-- translated from: 5eb9654156eb -->
