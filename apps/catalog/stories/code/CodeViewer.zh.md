## code-codeviewer

按语言上色显示代码。

- 它来自 `@najimu/ui` 之外的独立包 `@najimu/code`。语言在该语言的文本第一次出现时获取，在那之前文本为单色
- 语言由 `name` 的扩展名或 `language` 决定
- 在页面中，它的高度与代码相同。用 `className` 指定高度，或用 `fill` 填满有高度的框，内容就会在内部滚动
- 行号不会随代码一起复制

## code-codeviewer--marked-lines

标出要讨论的行。传入 `line` 还会滚动到那一行。

## code-codeviewer--with-comments

行上的评论。选择一段代码，或先按列表中的加号再按某一行。

## code-codeviewer--from-the-middle

文件中间的一段。

## code-codeviewer--long-file

50,000 行。只有接近可见区域的行才会逐行绘制。

## code-codeviewer--in-markdown

在助手的回答中：`Markdown` 把代码块交给它。

## code-codeviewer--in-a-preview

`codeFiles` 在 `FilePreview` 中打开代码和纯文本文件。
