## components-frame

在你的页面里显示另一个页面的 `<iframe>`。它以安全的设置开始，大小与内容相称，页面加载慢或没有加载出来时会说明情况。

- `title` 向屏幕阅读器说明里面是什么，必须填写
- `src` 是地址，`html` 是作为独立页面显示的 HTML。HTML 中的脚本不会运行，也接触不到外面的页面
- 里面的页面处在 sandbox 中。`sandbox` 列出它可以做的事
- `fit` 让内嵌框架和里面的页面一样高；`ratio` 保持形状；`pageWidth` 把宽页面缩小显示
- 页面在接近屏幕时才加载。有 `poster` 时，按下之后才加载
- `useFrameLink` 和 `connectParent` 让两个页面互相调用对方的函数

## components-frame--default

把 HTML 作为独立的页面显示，高度与它本身一致。

## components-frame--failed

没有按时（`timeout`）加载出来的页面会被说明，并可以重试。这里内嵌框架在等待里面的页面连接（`awaitLink`），而这段 HTML 不会连接。

## components-frame--fit-height

加上 `fit` 后，内嵌框架会跟随里面页面的高度。其他来源的页面自己报告高度：它调用 `@najimu/devtools/frame` 的 `connectParent`。`minHeight` 和 `maxHeight` 限定范围。

## components-frame--inside

上面那些内嵌框架里的页面。它不出现在侧边栏中。

## components-frame--link

两个页面互相调用对方的函数并得到回答。`useFrameLink` 是外面页面的一端，`connectParent` 是里面页面的一端。每一端都写明自己听谁的，以及允许对方调用什么。

## components-frame--poster

加上 `poster` 后，在用户要求之前什么都不会加载。

## components-frame--ratio

加上 `ratio` 后，内嵌框架在任何宽度下都保持形状，就像视频或地图。

## components-frame--scripts

`scripts` 在里面的页面中运行函数，每个都由 `frameScript` 用应用里写的函数和它的参数生成。这里的 HTML 是一个空列表，由脚本填充。只有 `sandbox` 允许时，`html` 中的脚本才会运行。

## components-frame--smaller

加上 `pageWidth` 后，里面的页面按这个宽度排版，内嵌框架更窄时会缩小显示。

## components-frame--themed

`css` 把 CSS 放进里面的页面，`theme` 把内嵌框架所在位置的颜色和尺寸作为 `--najimu-*` 属性交给那个页面：这段 HTML 没有自己的颜色，会跟随浅色和深色。
