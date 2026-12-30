## components-fontviewer

用来查看字体的内容：以多种字号显示可以改写的文字，列出全部字符，并显示字体自带的信息，例如许可证。

- 接受 TrueType、OpenType、WOFF 和 WOFF2，可以是地址或字节
- 可变字体的每个轴有一个滑块，还有已命名样式的列表
- 字体中没有的字符会列在文字下方，这些字符由其他字体绘制
- 字体只在查看器里使用，不影响页面的其他部分
- Chrome 不向页面提供 WOFF2 的解压。不传入 `unpack` 时，在 Chrome 中只显示示例

## components-fontviewer--default

可变字体：字重从 400 到 700。

## components-fontviewer--characters

字体能绘制的全部字符，按文字种类列出。按下一个字符会放大显示它和它的编码。

## components-fontviewer--details

字体自带的信息：由谁制作，允许怎样使用。

## components-fontviewer--with-comments

传入 `comments` 后，可以对整个字体和其中的每个字符发表评论：选择一个字符，再按它下方的“评论”。在示例和详细信息中，列表中的加号用于评论整个字体。评论由应用保存。新字体中不再有的字符，其评论仍留在列表中，并会加以说明。

## components-fontviewer--failure

不论名称如何，内容都不是字体的文件。
