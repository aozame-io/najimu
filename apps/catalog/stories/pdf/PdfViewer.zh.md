## pdf-pdfviewer

在页面中用应用的外观显示 PDF：可以滚动、翻页和缩放页面，可以选择并复制文字，还可以加上保存文件的按钮。

- 它来自 `@najimu/pdf`，是 `@najimu/ui` 之外的独立包。文件由 pdf.js 读取：应用一并安装 `pdfjs-dist`，它在第一个查看器出现时才加载
- 在 `label` 中写明这是什么文件。页面的文字是真正的文字，读屏软件可以读出
- 用 `className` 给它一个高度。只绘制看得见的页面，所以长文件和短文件一样轻
- PDF 里的脚本绝不会运行，表单也不能填写

## pdf-pdfviewer--download

加上 `download` 后，会出现保存文件的按钮。传入文字时，它是保存的文件名。

## pdf-pdfviewer--whole-page

`zoom="page"` 一次显示整页；数字是比例，1 为 100%。

## pdf-pdfviewer--japanese

一个没有内嵌字体的日文文件。它需要 pdf.js 的 `cmaps/`，由 `assets` 指明位置，并用读者设备上的日文字体绘制。

## pdf-pdfviewer--long-file

五百页。输入页码可以立刻跳到任何一页。

## pdf-pdfviewer--thumbnails

工具栏的第一个按钮会显示一列页面的小图；`thumbnails="open"` 让它从一开始就显示。按一下就到那一页，方向键在这一列里移动。

## pdf-pdfviewer--search

放大镜，或者在查看器里按 Ctrl+F 和 ⌘F，会查找整个文件，包括没有绘制的页面。Enter 到下一处，Shift+Enter 到上一处。

## pdf-pdfviewer--links

文件里的链接可以使用：指向文件中某一页的链接会到那一页，指向网页地址或邮件地址的链接在另一个标签页中打开。其他种类的地址，以及链接会执行的东西，都会去掉。`links={false}` 会去掉所有链接。

## pdf-pdfviewer--with-comments

传入 `comments` 后，可以对文字、某个位置或整页发表评论。选中文字后按“评论”，或按列表中的加号。评论由应用保存。换成较新的文件时，会重新查找这些文字；文字已不存在的评论仍留在列表中，并会加以说明。

## pdf-pdfviewer--loading

文件还在路上时的样子。最初的 0.3 秒什么都不显示：立刻就到的文件不会闪一下。

## pdf-pdfviewer--failure

一个不是 PDF 的文件，带有重试的按钮。
