## components-comments

对文件的评论，适用于任何类型的查看器：文件中有标记，旁边的列表里有评论和回复。

- `PdfViewer` 已内置评论功能，传入 `comments` 即可。这里的组件用于你自己的查看器
- `useComments` 保存当前选中的评论和正在书写的位置。`CommentArea` 包住文件并绘制列表，`CommentToggle` 显示列表，`CommentPin` 标记位置，`CommentOffer` 出现在选中文字的旁边
- 评论由应用保存。`comments` 的每个函数都可以返回 Promise：按钮会等待它完成，失败时文字仍留在输入框中
- 不传 `onAdd`、`onReply` 等函数时，评论只能阅读

## components-comments--on-a-picture

图片上的图钉。按下后，列表中会显示对应的评论。

## components-comments--new-comment

按下加号后，先要指定位置：按图片上的某处，或用键盘按提示旁的按钮。

## components-comments--only-to-read

只传入 `threads` 时，评论可以阅读，但不能添加任何内容。

## components-comments--beside-selected-text

在文件中选中文字后，出现在它旁边的按钮。
