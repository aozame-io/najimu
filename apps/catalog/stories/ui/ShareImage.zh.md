## components-shareimage

其他网站随您的页面链接一起展示的图片，大小为 1200 × 630 像素。这里缩小显示。

- 生成 PNG 的方法：在服务器上使用 `next/og` 或 satori，或者在构建时用浏览器截图。指南中有各自的示例
- 文字会自行选择大小，过长的部分会被截断
- 图片会出现在其他网站上，因此使用 `theme` 和 `accent`，而不是页面的主题
- `ShareTags` 把图片地址、标题和说明写入页面的 `<head>`

## components-shareimage--dark

`theme` 和您自己的 `accent`。

## components-shareimage--long-title

较长的文字会缩小，仍放不下时截断。网站名称的位置不变。

## components-shareimage--tags

`ShareTags` 写入 `<head>` 的内容，以及用于 GitHub 的 Markdown 卡片。在 GitHub 上，链接只是一行文字。

## components-shareimage--with-picture

照片，或页面本身的画面。
