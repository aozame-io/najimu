## components-image

图片。

- `alt` 必须写：用简短的文字说明图片里有什么。只有当图片对旁边的文字没有任何补充时才写 `''`
- 传入 `ratio`，或文件的 `width` 和 `height`，这样图片到达时页面不会跳动
- 加载时方框是灰色的，无法加载时那里显示 `alt`
- 加上 `zoom` 后，点击会放大显示。按 Escape、点击关闭按钮或图片旁边即可关闭

## components-image--own-shape

传入文件的 `width` 和 `height` 后，图片保持自己的形状，不会被裁剪。

## components-image--fit

`cover` 填满方框并裁掉边缘；`contain` 显示整张图片。

## components-image--caption

`caption` 是图片下方的一行文字。它不能代替 `alt`。

## components-image--zoom

点击后，图片会放大到窗口允许的大小。

## components-image--failed

图片无法加载时，`alt` 显示在它的位置。传入 `onRetry` 后，还会出现一个重试按钮。

## components-image--decoded

`decode` 是应用自己的解码函数，用于浏览器无法显示的格式，例如 HEIC 或 TIFF。只有在浏览器显示失败后才会调用，并返回浏览器能显示的文件。

## components-image--heic

iPhone 的照片是 HEIC，大多数浏览器打不开。把 `@najimu/heic` 的 `decodeHeic` 传给应用的 `UiProvider`，所有组件就都能显示它。

## components-image--own-fallback

`fallback` 可以在那里放别的内容，例如重试按钮。
